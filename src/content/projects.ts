import type { Group, Project, ShelfItem } from './types.ts'

export const groups: Group[] = [
  { id: 'quant', label: 'Market research' },
  { id: 'tools', label: 'AI and tools' },
  { id: 'apps', label: 'Apps' },
  { id: 'competitions', label: 'Competitions' },
  { id: 'games', label: 'Games' },
  { id: 'nonprofit', label: 'Nonprofit' },
]

const gh = (repo: string) => `https://github.com/FrankieBiz/${repo}`

/**
 * The plates, in catalogue order. Every number below is copied from the
 * repository named in `sources`; if a figure isn't in a repo, it isn't here.
 */
export const projects: Project[] = [
  {
    id: 'faultline',
    title: 'FaultLine',
    group: 'tools',
    year: '2026',
    featured: true,
    result: 'Meta’s model fixed the seeded bug in 3 of 3 live trials; the checks rejected all 6 plausible wrong patches.',
    stack: ['Python', 'TypeScript', 'Playwright', 'Bubblewrap'],
    repo: gh('Faultline'),
    isPrivate: false,
    extraLinks: [{ label: 'Judge page', href: 'https://frankiebiz.github.io/Faultline/' }],
    sources: ['Faultline/README.md', 'Faultline/docs/EVALUATION.md', 'Faultline/docs/evidence/2026-10-31-controller-ledger-meta.md'],
    problem:
      'AI coding agents will happily say “fixed.” Take a checkout that returns HTTP 500 for anyone who skips the coupon field: “the endpoint returns 201 now” and “the order total is right” are different claims, and only the second one matters. I wanted a tool that makes a model’s patch earn the word.',
    built:
      'A local developer tool, built for the Meta Global AI Developer Hackathon. A real Chromium session reproduces the failure twice. Meta’s muse-spark-1.3 proposes a single-file diff. Before anything runs, a policy check parses the patched file and rejects bare imports, dynamic execution and catch-all exception handlers that would hide the bug. The candidate then runs inside a Bubblewrap sandbox under cgroup v2 limits (512 MiB, 64 tasks, one CPU), which the runtime reads back from the kernel and refuses to trust if they don’t match. A patch counts only after it passes 44 checks written independently of the fix.',
    outcome:
      'Three live Meta trials, three verified on the first attempt, median 10.5 seconds. On an authored corpus, a naive “returns 201” check accepted 5 of 6 wrong repairs; FaultLine accepted none, accepted both correct ones, and stopped three out-of-policy patches before they ran. 2,958 test executions passed at submission. The README lists the limits next to the result: one checkout route, ten defects, and no Meta run over the full corpus yet.',
    learned:
      'Isolation and verification are separate jobs. The sandbox limits what a bad patch can damage; the 44 assertions are what notice it’s wrong, and they only work because they were written by someone who knew what the checkout should do. I write that kind of check first now, before a model sees the code.',
    margin: 'Naive check: fooled 5 times out of 6.',
    artifact: {
      kind: 'image',
      src: 'artifacts/faultline-inspector',
      widths: [800, 1600],
      width: 1600,
      height: 1000,
      frame: 'screen',
      alt: 'The FaultLine Inspector: a large headline reading “Make every AI fix prove itself,” a URL field with a Crawl this URL button, and a notice that the seeded checkout defect is live.',
      caption: 'The FaultLine Inspector, captured 4 November 2026, configured with the labelled deterministic fallback, so no model is called.',
    },
  },
  {
    id: 'isonade',
    title: 'Isonade',
    group: 'quant',
    year: '2026',
    featured: true,
    result: 'Replays 389k–457k ticks a second. Under realistic fills, every test window went negative, so I rejected it.',
    stack: ['Rust', 'Python', 'NumPy'],
    repo: gh('HFT-Crypto-Experiment'),
    isPrivate: false,
    sources: [
      'HFT-Crypto-Experiment/proofs/README.md',
      'HFT-Crypto-Experiment/proofs/results/ethusdc_results.json',
      'HFT-PLY/docs/RESEARCH_DOSSIER.md (private), forensic post-mortem',
    ],
    problem:
      'Can a small cross-market strategy make money quoting crypto perpetuals from a home internet connection? I wanted a number instead of a hunch, and I wanted the test to be hard enough that a yes would mean something.',
    built:
      'A Rust discrete-event simulator with fixed-point prices, separate exchange and client clocks, a cancel queue that can lose races, and a strictly pessimistic place in the queue. On top of it, a 28-feature model (a one-second MLP blended with a five-second ridge regression) and two separate toxicity heads that pull only the exposed quote when informed flow arrives. Every study runs train, then validate, then a sealed 72-hour test the model never saw.',
    outcome:
      'On the sealed ETHUSDC tape the model strategy finished +$32.95 while the naive market maker lost $1,592.61 (Fig. {fig}). Then I took it apart. The deflated Sharpe probability was 0.452 on 92 fills, which is a coin flip. With trade-backed maker fills and measured residential latency, ETHUSDC went negative in every window, −$10.22 to −$23.13. A paper run on live public feeds made +$7.11 on $149,917.85 of turnover at zero fees, which is −$7.88 at a one-basis-point fee. The 32 fills that landed while a cancel was still in flight lost $7.91 between them.',
    learned:
      'My code handled a tick in 2.13 microseconds. The round trip from my desk to the exchange took 90 to 126 milliseconds, tens of thousands of times longer, and that gap decided the result. The most valuable file in the project is the rejection memo. It’s why the next project trades the weather.',
    margin: 'This chart is the flattering version. The realistic-fill numbers are in the text.',
    artifact: {
      kind: 'chart',
      chart: 'isonade-equity',
      caption:
        'Simulated profit and loss on the sealed 72-hour ETHUSDC test, 28–30 March 2024: optimistic queue model, 10 ms round trip, zero maker fee, $25,000 starting capital each. Four strategies, same tape. Data: proofs/results/ethusdc_results.json, downsampled from 4,323 points.',
    },
  },
  {
    id: 'chessbot',
    title: 'ChessBot',
    group: 'tools',
    year: '2026',
    featured: true,
    result: 'Move grades matched a depth-22 Stockfish reference on 116 of 144 decisions, with no server involved.',
    stack: ['JavaScript', 'WebAssembly', 'Stockfish 19'],
    repo: gh('ChessBot'),
    isPrivate: false,
    extraLinks: [{ label: 'Latest release', href: 'https://github.com/FrankieBiz/ChessBot/releases/latest' }],
    sources: ['ChessBot/README.md', 'ChessBot/docs/benchmarks.md'],
    problem:
      'Game review usually means a server queue, a review limit or a subscription, and it rarely says why a move was bad. I wanted a coach that runs on my own laptop and explains itself.',
    built:
      'A Chrome and Firefox extension that runs full-strength Stockfish 19 in WebAssembly, up to four engines at once. A quick pass grades the whole game; close calls are rechecked deeper in the background. Every mistake gets a reason checked on the board, mistakes come back as practice after 1, 3, 7, 21 and 60 days, and a small model trained on public-domain Lichess games estimates how often players find a sound move.',
    outcome:
      'Grades matched a depth-22 reference exactly on 116 of 144 decisions, and on 142 of 144 for serious versus minor. The find-rate forecast’s Brier score on held-out Lichess games fell from 0.1569 to 0.1305. Released as v3.8.2 under the GPL. The review button appears only after a game is over, so it can’t be used during live play.',
    learned:
      'The coach names a tactic only when Stockfish’s line actually wins material or mates. A wrong explanation is worse than none, so most of the work went into deciding when to say less.',
    artifact: {
      kind: 'image',
      src: 'artifacts/chessbot-review',
      widths: [720, 1440],
      width: 1440,
      height: 900,
      frame: 'screen',
      alt: 'ChessBot reviewing a game: a chessboard with arrows on the left; on the right, a move card explaining that 6…Nf6 loses a pawn, with Stockfish’s top lines and an advantage chart.',
      caption: 'Reviewing the 1858 Opera Game. The move card names the mistake, shows Stockfish’s lines, how often players find a sound move, and the most tempting error.',
    },
  },
  {
    id: 'hardset',
    title: 'Hardset',
    group: 'apps',
    year: '2026',
    result: '746 engine and storage tests run on Linux; CI drives the real app in the Simulator. Not yet on a physical iPhone.',
    stack: ['Swift', 'SwiftUI', 'SQLite', 'CloudKit'],
    repo: gh('hardset'),
    isPrivate: false,
    sources: ['hardset/README.md', 'hardset/DECISIONS.md'],
    problem:
      'I wanted a lifting logger that knows the specific machines I train on, counts sets per muscle fractionally, refuses to invent weekly targets, and says when a number is an estimate.',
    built:
      'A local-first iOS logger with CloudKit sync and no accounts. The engine imports nothing but Foundation, so its tests run on the Linux machine I actually have; a macOS runner compiles the app and widget, renders every screen and drives lifter journeys in the Simulator. Three invariants are enforced by types: duration is derived, never stored; rest is a deadline, never a countdown; the logging screen does no database work per render.',
    outcome:
      '379 core tests in 44 suites and 367 storage tests in 33 suites pass on Linux; 148 snapshot and UI-logic tests run on macOS. The app, widget and analysis layer build and run in CI. Nothing has run on a physical iPhone yet, and CloudKit sync, AlarmKit alarms and a real StoreKit purchase are still on the device checklist.',
    learned:
      'Some data-loss bugs are one missing method away. The sync library’s default response to an iCloud sign-out erases local data; the explicit override is now written down as a thing that must not regress, with a test around it.',
    margin: 'No target line on purpose: no weekly target is established.',
    artifact: {
      kind: 'phones',
      images: [
        {
          src: 'artifacts/hardset-train',
          widths: [330, 660],
          width: 1320,
          height: 2868,
          alt: 'Hardset logging screen: three sets of 225 pounds for 8 reps, a new-records note marked moderate confidence, and a rest timer at 1:37.',
        },
        {
          src: 'artifacts/hardset-volume',
          widths: [330, 660],
          width: 1320,
          height: 2868,
          alt: 'Hardset volume screen: 14 working sets in the last 7 days, with per-muscle counts for chest, front delts and triceps, each marked moderate confidence.',
        },
      ],
      caption: 'Release screenshots rendered by CI: logging a set with the rest timer running, and the weekly volume screen.',
    },
  },
  {
    id: 'kalshi-weather',
    title: 'HFT-PLY',
    group: 'quant',
    year: '2026',
    result: 'A read-only audit matched settlement on all 814 checkable market days. Still paper-only, by its own rules.',
    stack: ['Python', 'Decimal', 'NWP data'],
    isPrivate: true,
    sources: ['HFT-PLY/README.md (private)', 'HFT-PLY/docs/RESEARCH_DOSSIER.md (private)', 'HFT-PLY/python/hft_ply/fees.py (private)'],
    problem:
      'After Isonade I needed a market where being 100 milliseconds slow doesn’t matter. Kalshi’s daily temperature ladders move on hourly forecast updates and airport weather stations, not on microseconds.',
    built:
      'Research code that prices each temperature bracket from a calibrated multi-model forecast (CRPS-fitted EMOS) and uses the market’s own ladder as the prior. It models the exact fee arithmetic in whole cents, the climate day in local standard time, and the Celsius-to-Fahrenheit rounding at the station. Risk gates fail closed: an unknown station, stale data or an unparsed rule blocks the trade.',
    outcome:
      'A read-only audit of 12 temperature series at 9 stations, 22 September to 29 November 2026, found zero settlement differences on 814 of 814 checkable event-days; 3 of the 817 had gaps in the public record. It also turned up two parsing traps the code now guards against. No orders, no API keys. Before anything authenticated it has to pass 60 unseen test days and 14–21 days of shadow paper trading.',
    learned:
      'A recent paper found Kalshi’s prices already beat the raw National Blend of Models by about 10–11% in RMSE. So the market is my starting point, not the thing I’m trying to beat.',
    margin: 'Private repository. Described, not linked.',
    artifact: {
      kind: 'chart',
      chart: 'kalshi-fee',
      caption:
        'Taker fee per 100 contracts across the price ladder, computed with the repository’s formula, round_up(0.07 × C × P × (1 − P)). The maker fee on these weather series is $0.',
    },
  },
  {
    id: 'preregistered',
    title: 'Three studies built to say no',
    group: 'quant',
    year: '2026',
    result: 'SPY trend, SPY late-day momentum, NVDA pullbacks. Decision rules committed before the data; no edge claimed.',
    stack: ['Python standard library', 'SQLite'],
    isPrivate: true,
    sources: [
      'hft-quant-platform/README.md (private)',
      'hft-quant-platform/studies/spy-daily-v1/PREREGISTRATION.md (private)',
      'HFTv2/README.md (private)',
      'nvda-intraday-research/README.md (private)',
    ],
    problem:
      'It’s easy to backtest until something looks good. I wanted studies where the data, periods, costs and pass-or-fail rule were committed to Git before any real data was downloaded, so the result couldn’t be fitted after the fact.',
    built:
      'A daily SPY system that holds SPY above its moving average and cash below it. It never places an order: it records one frozen decision per trading day in a ledger and blocks itself on a stale quote or a calendar mismatch, and stops new buys after a 20% drawdown. Its holdout period can be released exactly once; the registry refuses reruns and overlapping windows. It has zero third-party runtime dependencies. Two spin-offs followed: a pre-registered test of SPY’s last 30 minutes, and a 15-second NVDA pullback strategy whose quote replays produce byte-identical reports.',
    outcome:
      'The SPY verdict is decided at twice the modelled costs against buy-and-hold, and the write-up says up front that the rule probably won’t beat holding SPY; its historical strength is smaller crashes. The NVDA strategy made zero trades in two observed sessions and has no qualifying results. The late-day study is a design with no code yet. None of these trade real money.',
    learned:
      'A clean “rejected” is a result. Writing the decision rule before the data arrives is the habit from this year I’d keep if I could only keep one.',
    margin: 'Private repositories. Described, not linked.',
    artifact: {
      kind: 'table',
      head: ['Verdict', 'Condition, at 2× costs', 'Consequence'],
      rows: [
        ['Dominates', 'Return ≥ buy-and-hold and max drawdown ≤ buy-and-hold', 'Shadow it'],
        ['Risk-reducing', 'Lower return, but lower max drawdown', 'Shadow it only as a risk overlay'],
        ['Dominated', 'Max drawdown not lower than buy-and-hold', 'Reject the rule for this period'],
      ],
      caption: 'The verdict table from studies/spy-daily-v1, committed before any data was downloaded. A negative return blocks any shadow period.',
    },
  },
  {
    id: 'hermes',
    title: 'Hermes Grants Studio',
    group: 'tools',
    year: '2026',
    result: 'Four agents find funders and draft. Only a person can verify a fact or press submit.',
    stack: ['Python', 'MCP', 'SQLite', 'Playwright'],
    isPrivate: true,
    sources: ['hermes-grants-studio/README.md (private)'],
    problem:
      'A small nonprofit spends hours retyping the same facts into grant portals. An agent can help with the retyping. It should never be the one that submits.',
    built:
      'A chat-first workspace with four specialist agents (grants, content, research and a chief), a shared library, and a verified organization vault of 104 fields in 13 sections. Drop in a PDF or a spreadsheet and the model proposes field values, each quoted from the source with a confidence score; a person approves each one. Packets turn verified facts into form-ready field sets and list what’s still missing.',
    outcome:
      'The grants agent has 20 tools and the library has 8, and every one that changes something only proposes. Filling a portal produces a screenshot to review, and the final submit is a human confirmation. Sending email, submitting forms and verifying its own facts are outside its reach by design.',
    learned:
      'I spent more time deciding which actions the agent must never take than writing prompts. That list is the reason the tool is safe to hand to someone else.',
    margin: 'Private repository, and it holds an organization’s records, so no screenshots here.',
    artifact: {
      kind: 'flow',
      steps: [
        { actor: 'Agent', action: 'Finds a funder, drafts, proposes vault values' },
        { actor: 'Person', action: 'Approves each fact', human: true },
        { actor: 'Actuator', action: 'Fills the portal form and screenshots it' },
        { actor: 'Person', action: 'Reviews the screenshot', human: true },
        { actor: 'Person', action: 'Presses submit', human: true },
      ],
      caption: 'The approval path from the README’s safety model. Steps in blue need a person.',
    },
  },
  {
    id: 'whsdsc',
    title: 'Wharton Data Science Competition',
    group: 'competitions',
    year: '2026',
    result: 'A five-model ensemble reached 0.683 AUC against an estimated ceiling of about 0.69.',
    stack: ['Python', 'pandas', 'scikit-learn', 'SciPy'],
    repo: gh('WHSDSC_2026'),
    isPrivate: false,
    sources: ['WHSDSC_2026/phase1d_methodology.txt', 'WHSDSC_2026/power_rankings.csv'],
    problem:
      'The 2026 Wharton High School Data Science Competition handed teams 25,827 line-level records from a hockey league and asked for power rankings, win probabilities for the first-round matchups, and a read on how much each team leans on its top line.',
    built:
      'Our team’s entry; this repository holds the modelling and the submission files. The records were rolled up into 1,312 game summaries, then 208 features: margin-adjusted Elo, rolling expected-goals windows, opponent-adjusted xG, Bayesian-smoothed win rates, goalie goals saved above expected. The top 50 fed a stack of five models with out-of-fold predictions and blend weights found by Nelder–Mead.',
    outcome:
      '0.683 AUC under 5-fold stratified cross-validation. To see how much signal was left, we tested how well same-game expected goals predict the result; that ceiling came out near 0.69. The rankings in Fig. {fig} are read straight from the submitted file.',
    learned:
      'Estimating the ceiling told us when to stop tuning. At 0.683 against roughly 0.69, another week of model work had very little left to find.',
    artifact: {
      kind: 'chart',
      chart: 'whsdsc-power',
      caption: 'Submitted power rankings for all 32 teams, a weighted blend of nine percentile-ranked metrics. Data: power_rankings.csv.',
    },
  },
  {
    id: 'gridiron',
    title: 'Gridiron GM',
    group: 'games',
    year: '2026',
    result: 'A deterministic football sim: over 2,000 test games, about 23 points a team, and favourites win about 70%.',
    stack: ['Luau', 'Rojo', 'React-lua', 'Lune'],
    repo: gh('gridiron-gm'),
    isPrivate: false,
    sources: ['gridiron-gm/README.md'],
    problem:
      'I wanted a football front-office game with real depth: drafts with hidden ratings, players who age, facilities that matter, and a coach who can get fired.',
    built:
      'A Roblox game written code-first in Luau, synced into Studio with Rojo and versioned in Git. The engine is pure, drive-based and server-authoritative: same seed, same game. Rookies come with fog-of-war scouting, players develop and retire, and owner expectations rise with a team’s prestige. The game logic runs headless under Lune, so whole seasons can be played and checked without opening Studio.',
    outcome:
      'A 2,000-game check prints the score distribution and how often favourites win: about 23 points per team and roughly 70% at last count. That script is how I tune the engine. Saves go through ProfileStore.',
    learned:
      'Determinism was the best early decision. When a game comes out strange, I replay its seed and watch the same thing happen again, which turns a vague bug report into a reproducible one.',
    artifact: {
      kind: 'table',
      head: ['Headless check', 'What it plays'],
      rows: [
        ['lune run tests/sim.luau', '2,000 games: score distribution, favourite win rate, determinism'],
        ['lune run tests/season.luau', 'One full season, through to a champion'],
        ['lune run tests/dynasty.luau', 'Three seasons: aging, the draft, coaching credits, career grades'],
      ],
      caption: 'The three headless test scripts from the README. None of them needs Roblox Studio.',
    },
  },
  {
    id: 'beyond-limits',
    title: 'Beyond Limits Care Foundation',
    group: 'nonprofit',
    year: '2025',
    result: 'A 501(c)(3) bringing farm and equine therapy to children with special needs. I founded it and built its site.',
    stack: ['HTML', 'CSS', 'GitHub Pages'],
    repo: gh('beyondlimitscarefoundation.org'),
    isPrivate: false,
    extraLinks: [{ label: 'Website', href: 'https://beyondlimitscarefoundation.org' }],
    sources: ['beyondlimitscarefoundation.org/index.html', 'FrankieBiz/README.md'],
    problem:
      'Time with horses and farm animals can help children with special needs build balance, coordination and confidence, and manage stress. The foundation exists to make that available, and it needs a clear way for families to find it and donors to fund it.',
    built:
      'The foundation runs its programs with The Village Farm: therapeutic riding, and hands-on time with goats, sheep, ducks and bunnies. I built and deployed its website on GitHub Pages, covering the programs, what they help with, partnerships and donations.',
    outcome:
      'The site is live at beyondlimitscarefoundation.org. Programs are funded through local donors, schools and organizations.',
    learned:
      'The site is a single HTML file with no build step. For an organization this size, the right amount of engineering was very little.',
    artifact: {
      kind: 'image',
      src: 'artifacts/blcf-site',
      widths: [640, 1280],
      width: 1280,
      height: 800,
      frame: 'screen',
      alt: 'The Beyond Limits Care Foundation homepage, introducing a 501(c)(3) nonprofit that brings sensory therapy to children with special needs.',
      caption: 'The foundation’s homepage, rendered from the index.html in its public repository.',
    },
  },
]

/** Smaller work, listed without a plate. */
export const shelf: ShelfItem[] = [
  {
    title: 'Apex OS',
    year: '2026',
    note: 'Coursework from Canvas run like a trading desk: assignments ranked in an order book, split into 15–45 minute tasks by Meta Llama, grades projected against a target. A second hackathon entry.',
    repo: gh('MetaHackathonApex'),
    isPrivate: false,
  },
  {
    title: 'Horizon',
    year: '2026',
    note: 'A weekly longevity review: Apple Health data against your own 56-day baselines, a deterministic rules engine, then one structured Claude call with a safety scan. Wellness guidance, never medical advice.',
    repo: gh('horizon'),
    isPrivate: false,
  },
  {
    title: 'Science-Based Lifting Atlas',
    year: '2026',
    note: 'An anatomy and exercise atlas where every claim links to its sources. 23 reviewed claims and 68 sources are compiled; nothing publishes without an approved batch.',
    repo: gh('science-lifting-atlas'),
    isPrivate: false,
  },
  {
    title: 'Spotter',
    year: '2026',
    note: 'An on-device lifting coach that counts reps and tempo from the camera. No frame leaves the phone. In progress.',
    isPrivate: true,
  },
  {
    title: 'ELOS for iOS',
    year: '2026',
    note: 'A training app with workout templates, splits, readiness check-ins and a friends feed, on Postgres with row-level security.',
    repo: gh('ELOS-iOS'),
    isPrivate: false,
  },
  {
    title: 'Olympus Arena',
    year: '2026',
    note: 'A real-time Greek-mythology quiz and battle game for the classroom.',
    isPrivate: true,
  },
  {
    title: 'ExonQuantBot',
    year: '2025',
    note: 'My first trading bot: RSS news scored with VADER sentiment, stored in SQLite, served by FastAPI, with rule-based signals for an Interactive Brokers account. Everything later on this page started here.',
    repo: gh('ExonQuantBot'),
    isPrivate: false,
  },
]
