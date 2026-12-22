import bundled from './knowledge.json';

export interface Fact {
  title: string;
  text: string;
}

const SOURCE = 'https://www.pedroduartek.com/chat-knowledge.json';
const FRESH_MS = 10 * 60_000;
const MAX_CHARACTERS = 40_000;

let cached: { facts: Fact[]; until: number } | undefined;

export function parseFacts(value: unknown): Fact[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const valid = value.every((f) => typeof f?.title === 'string' && typeof f?.text === 'string');
  return valid && JSON.stringify(value).length <= MAX_CHARACTERS ? (value as Fact[]) : null;
}

/**
 * The facts the chat may use. The website publishes them with every deploy, so they
 * stay in step with its pages. The bundled copy covers the site being unreachable.
 */
export async function getKnowledge(): Promise<Fact[]> {
  if (cached && cached.until > Date.now()) return cached.facts;
  let facts: Fact[] | null = null;
  try {
    const response = await fetch(SOURCE, { signal: AbortSignal.timeout(2000) });
    if (response.ok) facts = parseFacts(await response.json());
    if (!facts) console.warn(`Chat knowledge not usable: ${response.status}`);
  } catch (error) {
    console.warn('Chat knowledge not reachable', String(error));
  }
  cached = { facts: facts ?? cached?.facts ?? bundled, until: Date.now() + FRESH_MS };
  return cached.facts;
}

export function forgetKnowledge(): void {
  cached = undefined;
}
