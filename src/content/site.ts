import type { Evidence } from './types.ts'

export const site = {
  name: 'Frankie Bisignano',
  url: 'https://frankiebiz.github.io/',
  title: 'Frankie Bisignano: projects, 2025–2026',
  description:
    'High-school student near Philadelphia looking for an internship in quant research, machine learning, iOS or developer tooling. Projects include a checker for AI-written bug fixes, a market simulator and an in-browser chess coach.',
  lede: [
    'I’m a high-school student near Philadelphia looking for an internship in quant research, machine learning, iOS or developer tooling.',
    'Start with a checker for AI-written bug fixes, a market simulator whose stress tests rejected its own strategy, and a chess coach that runs Stockfish in your browser.',
  ],
  links: {
    /**
     * Résumé link switch. `null` hides every Résumé link while public/resume.pdf
     * doesn't exist. Put the real PDF at public/resume.pdf and set this to
     * 'resume.pdf' to bring the links back.
     */
    resume: null as string | null,
    email: 'frankabisignano@gmail.com',
    github: 'https://github.com/FrankieBiz',
  },
  about: [
    'My first trading bot, in December 2025, scored news headlines for sentiment and turned them into signals for Exxon stock. The market projects above came after it.',
    'I also build iOS apps, mostly for lifting, and tools for working with AI coding agents. I co-founded Beyond Limits Care Foundation, which is planning free farm and equine therapy for children with special needs. In the winter I ski.',
  ],
  /** Working habits, each tied to the file that shows it. */
  habits: [
    {
      lead: 'Decision rules committed before data',
      body: 'The SPY study’s data, periods, costs and verdict table were committed to Git before any data was downloaded, and its holdout can be released once.',
      evidence: { repo: 'hft-quant-platform', path: 'studies/spy-daily-v1/PREREGISTRATION.md', private: true },
    },
    {
      lead: 'iOS engines tested on Linux',
      body: 'Hardset’s engine imports only Foundation, so 746 of its tests run on the Linux machine I use; a macOS runner builds the app and drives it in the Simulator.',
      evidence: { repo: 'hardset', path: 'README.md' },
    },
    {
      lead: 'Recorded evidence for results',
      body: 'FaultLine exports each verified repair as a checksummed, script-free replay that can be re-checked offline.',
      evidence: { repo: 'Faultline', path: 'README.md' },
    },
  ] satisfies { lead: string; body: string; evidence: Evidence }[],
}
