export type FaqItem = { question: string; answer: string };

export type FaqContent = {
  eyebrow: string;
  heading: string;
  description: string;
  items: FaqItem[];
};

export const DEFAULT_FAQ: FaqContent = {
  eyebrow: "Frequently Asked",
  heading: "Working together, answered",
  description:
    "Common questions about services, technology choices, availability and how an engagement starts.",
  items: [
    {
      question: "What services does Muhammad Qomarudin offer?",
      answer:
        "End-to-end product engineering: REST and real-time APIs with Node.js, Express, Go and Gin, relational data modelling on PostgreSQL and MySQL, and typed front ends built with Next.js, React and TypeScript. Projects usually start with a short discovery call, followed by a written scope, a delivery plan and weekly progress updates.",
    },
    {
      question: "Which technologies are used most often?",
      answer:
        "TypeScript, Next.js, React and Tailwind CSS on the front end; Node.js, Express, Golang, Laravel and Prisma on the back end; PostgreSQL, MySQL and MongoDB for storage; plus Docker, GitHub Actions and Cloudflare for deployment and delivery. The stack is always chosen to fit the product rather than the other way around.",
    },
    {
      question: "Is freelance or contract work available?",
      answer:
        "Yes. Muhammad is open to freelance engagements, long-term contracts and full-time engineering roles. Short focused builds such as an API integration, a performance pass or a dashboard typically take two to four weeks, while larger platforms are scoped in milestones.",
    },
    {
      question: "How does a project usually start?",
      answer:
        "Send a short message through the contact form with the goal, the deadline and any existing systems. You will receive a reply within one business day covering feasibility, an estimated timeline and the next concrete step, usually a 30 minute call to confirm scope before any code is written.",
    },
  ],
};
