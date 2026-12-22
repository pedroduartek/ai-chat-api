import { connect } from 'cloudflare:sockets';

export interface SmtpServer {
  host: string;
  user: string;
  pass: string;
}

const TIMEOUT_MS = 20_000;
const base64 = (value: string) => btoa(String.fromCharCode(...new TextEncoder().encode(value)));

/**
 * Delivers one message over SMTP with TLS from the start (port 465).
 * nodemailer's own transport connects by IP address, which the Workers TLS socket refuses.
 */
export async function sendSmtp(server: SmtpServer, from: string, to: string, message: string): Promise<void> {
  const socket = connect({ hostname: server.host, port: 465 }, { secureTransport: 'on', allowHalfOpen: false });
  const reader = socket.readable.getReader();
  const writer = socket.writable.getWriter();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = '';

  /** Reads one reply, which may span several lines ("250-..." continues, "250 ..." ends). */
  async function expectReply(code: number, step: string): Promise<void> {
    for (;;) {
      const end = /^(\d{3}) .*\r\n/m.exec(buffer);
      if (end) {
        const reply = buffer.slice(0, end.index + end[0].length).trim();
        buffer = buffer.slice(end.index + end[0].length);
        if (Number(end[1]) !== code) throw new Error(`SMTP ${step} failed: ${reply}`);
        return;
      }
      const { value, done } = await reader.read();
      if (done) throw new Error(`SMTP connection closed during ${step}`);
      buffer += decoder.decode(value, { stream: true });
    }
  }

  async function command(line: string, code: number, step: string): Promise<void> {
    await writer.write(encoder.encode(`${line}\r\n`));
    await expectReply(code, step);
  }

  async function deliver(): Promise<void> {
    await expectReply(220, 'greeting');
    await command('EHLO api.pedroduartek.com', 250, 'EHLO');
    await command(`AUTH PLAIN ${base64(`\0${server.user}\0${server.pass}`)}`, 235, 'AUTH');
    await command(`MAIL FROM:<${from}>`, 250, 'MAIL FROM');
    await command(`RCPT TO:<${to}>`, 250, 'RCPT TO');
    await command('DATA', 354, 'DATA');
    // Lines are CRLF, and a leading dot is doubled so it cannot end the message early.
    const body = message.replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..').replace(/\r\n$/, '');
    await command(`${body}\r\n.`, 250, 'message');
    await writer.write(encoder.encode('QUIT\r\n'));
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('SMTP timed out')), TIMEOUT_MS);
  });
  const delivery = deliver();
  delivery.catch(() => {});
  try {
    await Promise.race([delivery, timeout]);
  } finally {
    clearTimeout(timer);
    await socket.close().catch(() => {});
  }
}
