export const site = {
  name: 'Frankie Bisignano',
  url: 'https://frankiebiz.github.io/',
  title: 'Frankie Bisignano: a catalogue of work, 2025–2026',
  description:
    'High-school builder near Philadelphia. Market research that reports when there is no edge, an AI repair tool that won’t trust its own patches, iOS apps that say when they’re guessing.',
  subtitle: 'A catalogue of work, 2025–2026. Market research, apps and tools, including the experiments that didn’t pan out.',
  lede: [
    'I’m a high-school student near Philadelphia. I build software that has to prove itself: a market simulator that told me there was no edge, an AI repair tool that won’t accept a patch until independent checks pass, and an iOS logger that says when it’s estimating.',
    'I’m looking for an internship in quant research, machine learning, iOS or developer tooling.',
  ],
  links: {
    resume: 'resume.pdf',
    email: 'frankabisignano@gmail.com',
    github: 'https://github.com/FrankieBiz',
  },
  about: [
    'I started writing trading bots in late 2025. The first one scored news headlines for sentiment and turned them into signals for Exxon stock. Most of what I’ve learned since came from building better ways to find out that ideas like that don’t work, and then using them on my own ideas.',
    'Outside the markets I build iOS apps, mostly for lifting, which I do a lot of, and tools for the AI coding agents I work with every day. I founded Beyond Limits Care Foundation, which brings farm and equine therapy to children with special needs. In the winter I ski.',
  ],
  howIWork: [
    {
      lead: 'The rule comes before the data.',
      body: 'Pass-or-fail criteria, test periods and costs go into Git before I download anything. A study that can’t reject its own idea isn’t telling me much.',
    },
    {
      lead: 'Limits go next to results.',
      body: 'Every number I report says what it was measured on and what hasn’t been tested yet. You’ll see that on every plate here.',
    },
    {
      lead: 'Agents write code; tests decide.',
      body: 'I build with Claude and Codex daily. I treat their output the way FaultLine treats a patch: it counts once a check I trust passes, and I keep the diffs small enough to read.',
    },
    {
      lead: 'Test on the machine you have.',
      body: 'My computer runs Linux, so even my iOS engines are written to be tested there, and CI on macOS covers the rest. Things I haven’t been able to check on a real device are listed as unchecked.',
    },
  ],
} as const
