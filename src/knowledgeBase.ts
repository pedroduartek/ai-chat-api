// Facts the chat may use. Edit here and deploy.
export const knowledgeBase: { title: string; text: string }[] = [
  {
    title: "HOME",
    text: "Pedro Duarte is a Senior Software Engineer based in Lisbon, Portugal, with 5+ years of experience building scalable backend systems in C#/.NET. His personal website at pedroduartek.com is also a learning project where he used AI-assisted tools to pick up React and TypeScript.",
  },
  {
    title: "ABOUT",
    text: "Pedro is a Senior Software Engineer with 5+ years of experience and a strong track record as a Tech Lead. He specialises in system design, delivery, and production reliability across SQL and NoSQL data stores, microservices, and event-driven architectures with Kafka.",
  },
  {
    title: "CONTACT",
    text: "You can contact Pedro at: Email: pedroduartek@gmail.com, LinkedIn: linkedin.com/in/pedroduartek, GitHub: github.com/pedroduartek, Website: pedroduartek.com, CV: pedroduartek.com/cv, Contact page: pedroduartek.com/contact",
  },
  {
    title: "SKILLS",
    text: "Backend: C#, .NET 6–10, REST APIs, ASP.NET Core, microservices, event-driven systems, domain-driven design. Data & Messaging: SQL Server, Kafka, PostgreSQL, Elasticsearch, Redis. Infrastructure & DevOps: Docker, Kubernetes, ArgoCD, Azure DevOps Pipelines; Structurizr from January to August 2026. Testing: xUnit, Stryker (mutation testing), Vitest, Playwright. AI: Claude and Llama today; Codex and GitHub Copilot from March 2024 to August 2026, no longer in use.",
  },
  {
    title: "EXPERIENCE_ENHESA_LEAD",
    text: "Pedro is currently a Senior Software Engineer and Tech Lead at Enhesa since March 2023. He reduced authentication latency by 93% (from ~1.5s to under 100ms) using Redis caching and a circuit breaker, built a configuration-driven Integrations Service that cut setup time from weeks to hours, and led a cross-service security initiative that brought production vulnerabilities to zero.",
  },
  {
    title: "EXPERIENCE_ENHESA_SWE",
    text: "Before becoming Tech Lead, Pedro worked as a Software Engineer at Enhesa from May 2022 to March 2023, contributing to backend microservices and event-driven systems using C#/.NET, Kafka, and SQL Server.",
  },
  {
    title: "EXPERIENCE_VORTAL",
    text: "Pedro worked at VORTAL as a Software Engineer from August 2021 to April 2022, helping build the company's initial microservices during a transition from a monolith architecture, using C# .NET Core and SQL Server.",
  },
  {
    title: "EXPERIENCE_CLOSER",
    text: "Pedro started his career at Closer Consulting, first as an Intern (June 2020 – August 2020) then as a Junior Software Engineer (September 2020 – August 2021). He built web applications with .NET MVC, Razor, and SQL Server for various client projects.",
  },
  {
    title: "EXPERIENCE_TIMELINE",
    text: "Career timeline (chronological): Closer Consulting: Intern & Junior (June 2020 – August 2021); VORTAL: Software Engineer (August 2021 – April 2022); Enhesa: Software Engineer (May 2022 – March 2023) and Senior Software Engineer / Tech Lead (March 2023 – Present).",
  },
  {
    title: "EDUCATION_POLYTECHNIC",
    text: "Pedro holds a BSc in Management Information Systems from the Polytechnic Institute of Setúbal, completed between September 2017 and June 2020 with a GPA of 15/20.",
  },
  {
    title: "EDUCATION_FORMABASE",
    text: "Pedro also completed a Certificate in Web Creation at Formabase (October 2016 – February 2017), covering PHP, HTML, and CSS.",
  },
  {
    title: "CONFERENCES",
    text: "Pedro attended Azure Dev Summit in October 2025 in Lisbon as a participant, including a full-day Aspire workshop. He also volunteered at Web Summit in November 2019 in Lisbon, one of the world's biggest technology conferences.",
  },
  {
    title: "KEY_ACHIEVEMENTS",
    text: "Pedro's key achievements include: a 93% authentication latency reduction (from ~1.5s to under 100ms) via Redis caching; eliminating all production vulnerabilities through a cross-service security initiative; cutting integration setup time from weeks to hours with a configuration-driven service; and adopting Stryker mutation testing to improve unit test quality.",
  },
  {
    title: "PROJECT_WEBSITE",
    text: "Pedro's personal portfolio at pedroduartek.com was built using AI-assisted development as a backend engineer learning modern frontend. The stack is React 19, TypeScript, Vite, Tailwind CSS, and React Router, with AI-assisted tooling used throughout.",
  },
  {
    title: "PROJECT_HOMEASSISTANT",
    text: "Pedro runs a self-hosted, local-first Home Assistant smart home spanning 800+ entities across 14 rooms. Beyond lighting, covers, gates, climate, and alarm, it runs a solar and energy layer on a Deye inverter and battery that shifts high-draw appliances (pool pump, car charger, water heater) onto real solar surplus and tracks the savings, plus pool automation, Reolink cameras with AI person and animal detection, and secure remote access over a Cloudflare Tunnel. Built on Home Assistant OS with a ZHA Zigbee network (50+ Zigbee devices), it favours local control and reliability over gadget-driven novelty.",
  },
  {
    title: "PROJECT_CHATAPI",
    text: "Pedro built the AI Chat API: a TypeScript Cloudflare Worker for conversational AI using Llama 3.1 on Workers AI, with a small knowledge base, rate limiting and a contact email endpoint. It replaced his first version, a self-hosted C#/.NET 10 API with Ollama on a VPS. Open-source at github.com/pedroduartek/ai-chat-api.",
  },
  {
    title: "PROJECT_DUARTEK",
    text: "DUARTEK is a local-first smart-home product Pedro built end to end. It runs on Home Assistant OS with a ZHA Zigbee network, secure remote access over a Cloudflare Tunnel (no open ports, 2FA, geo-block, rate limiting), and energy automations that shift high-draw appliances onto real solar surplus using sensors derived from the inverter telemetry. Its marketing site at duartek.pt is a React 19 + TypeScript + Vite single-page app on Vercel, with a performance-tuned brand wall and Open Graph metadata; Python tooling generates the brand, favicon, social image, and print-ready flyers via headless Chrome. Website: duartek.pt.",
  },
  {
    title: "PROJECT_PRODMONITOR",
    text: "Pedro built Production Monitor, a synthetic-monitoring service that runs real end-to-end checks against all his production apps every day and emails a report. It is a .NET 10 console app that GitHub Actions runs on a daily cron, using Playwright for .NET to load each site in a real browser, verify Open Graph images, check TLS certificate expiry, and confirm the AI chat API is healthy. Any failure emails immediately and marks the run red; a passing run emails only weekly. Email delivery uses MailKit and Brevo. Open-source at github.com/pedroduartek/prod-monitor.",
  },
  {
    title: "HOBBIES",
    text: "Outside of work Pedro enjoys fishing, motorcycle riding, and cooking. He also runs a Home Assistant smart home with 50+ Zigbee devices, which he treats as a personal lab for automation and event-driven thinking.",
  },
  {
    title: "ENGINEERING_PHILOSOPHY",
    text: "Pedro is passionate about building reliable, scalable systems that solve real problems. He values clean maintainable code and treats production reliability as a first-class concern. Despite being a backend engineer, he actively participates in UX discussions because he believes great software is ultimately about how users experience it.",
  },
  {
    title: "FAQ_CV",
    text: "Pedro Duarte's CV can be downloaded at https://pedroduartek.com/cv",
  },
  {
    title: "FAQ_LOCATION",
    text: "Pedro Duarte is based in Lisbon, Portugal.",
  },
  {
    title: "FAQ_ROLE",
    text: "Pedro's primary role is Senior Software Engineer, with tech lead experience since March 2023. He focuses on backend systems, microservices, event-driven architectures, and production reliability.",
  },
  {
    title: "FAQ_EXPERIENCE_YEARS",
    text: "Pedro has 5+ years of software engineering experience, starting his career in June 2020 as an intern at Closer Consulting.",
  },
  {
    title: "FAQ_PREFERENCE",
    text: "Pedro's primary focus and preference is backend development (systems, microservices, and reliability), though he enjoys learning and contributing to frontend work (React/TypeScript) when useful.",
  },
  {
    title: "CURIOSITIES",
    text: "Curiosities: Pedro runs a Home Assistant setup with 50+ Zigbee devices as a personal lab; he built his portfolio using AI-assisted development and GitHub Copilot; he volunteered at Web Summit 2019 and attended Azure Dev Summit 2025; he enjoys fishing and motorcycle riding.",
  },
  {
    title: "FAQ_FROM",
    text: "Pedro is based in Lisbon, Portugal. This KB does not state his place of birth or hometown explicitly.",
  },
];
