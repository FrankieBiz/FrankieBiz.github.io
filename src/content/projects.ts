import type { Group, Project, ShelfItem } from './types.ts'

export const groups: Group[] = [
  { id: 'quant', label: 'Market research' },
  { id: 'tools', label: 'AI and tools' },
  { id: 'apps', label: 'Apps' },
  { id: 'competitions', label: 'Competitions' },
  { id: 'games', label: 'Games' },
  { id: 'nonprofit', label: 'Nonprofit' },
]

/** Commits the public evidence links point at, so a claim can be checked as it was made. */
export const PINS: Record<string, string> = {
  Faultline: 'd55094c099935fc4751cce0df105580164c76c31',
  'HFT-Crypto-Experiment': '4733876a8cde46fcd55a8a3b1798803c65733e66',
  ChessBot: '157fd4018fbb49fdad1b9aed52c32b139e63e2b9',
  hardset: '37b2673c271d0facb2bac277cd880fa189b071da',
  WHSDSC_2026: 'a816d4f788a81142cbd3b5f04bc4e359eea51176',
  'gridiron-gm': '1539b388bc462b3c348b98c55e35764e2ac3a936',
  'beyondlimitscarefoundation.org': '57ef949ed9262a1526195072092f1634b48060b4',
}

const gh = (repo: string) => `https://github.com/FrankieBiz/${repo}`

/**
 * Every number below is copied from the evidence files listed with it. Featured
 * projects become full case studies; the rest are concise, expandable entries.
 */
export const projects: Project[] = [
  {
    id: 'faultline',
    title: 'FaultLine',
    descriptor: 'A tool that checks AI-written bug fixes before anyone applies them',
    group: 'tools',
    year: '2026',
    featured: true,
    result:
      'Point it at a broken web app and it gets a model’s patch verified in a sandbox. Meta’s model passed 3 of 3 live trials on one seeded bug; the checks rejected all 6 plausible wrong patches.',
    stack: ['Python', 'TypeScript', 'Playwright', 'Bubblewrap'],
    repo: gh('Faultline'),
    isPrivate: false,
    extraLinks: [{ label: 'Judge page', href: 'https://frankiebiz.github.io/Faultline/' }],
    evidence: [
      { repo: 'Faultline', path: 'docs/replay/3573b32b-09bd-4f14-897d-cf6dccf9b118/artifacts/4bd63fef-3f80-4cfa-a258-049bae944ffd.md', note: 'Recorded repair: diff and 44/44 result' },
      { repo: 'Faultline', path: 'docs/evidence/2026-10-31-controller-ledger-meta.md', note: 'Three live Meta trials' },
      { repo: 'Faultline', path: 'docs/EVALUATION.md', note: 'Wrong-patch corpus' },
      { repo: 'Faultline', path: 'README.md', note: 'Test scorecard and limits' },
    ],
    note: 'One recorded Meta proposal was rejected because its diff did not apply cleanly; the second-round retry verified.',
    artifacts: [
      {
        kind: 'diff',
        file: 'apps/buggyshop-backend/app/routes/checkout.py',
        lines: [
          '@@ -43,7 +43,7 @@',
          '-    discount = cast(int, discounts.get(coupon_code))',
          '+    discount = cast(int, discounts.get(coupon_code, 0))',
          '     total = subtotal - discount',
          '     order: Order = {',
          '         "id": str(uuid4()),',
        ],
        record: [
          ['Baseline', 'failed: TypeError, int minus NoneType'],
          ['Model', 'Meta muse-spark-1.3, one attempt'],
          ['Assertions', '44 of 44 passed'],
          ['Bundle', 'verified, SHA-256 checksummed'],
        ],
        caption: 'The patch Meta’s model proposed in the retained replay of 28 October 2026, and the recorded verdict. One line changed: a missing coupon now means a discount of 0.',
      },
      {
        kind: 'image',
        size: 'small',
        src: 'artifacts/faultline-inspector',
        widths: [800, 1600],
        width: 1600,
        height: 1000,
        alt: 'The FaultLine Inspector: a URL field with a Crawl this URL button, and a notice that the seeded checkout defect is live.',
        caption: 'The local Inspector, captured 4 November 2026 with the labelled deterministic fallback, so no model is called.',
      },
    ],
    sections: [
      {
        head: 'The bug',
        paras: [
          'A seeded demo shop (Next.js and FastAPI) returns HTTP 500 at checkout whenever the coupon field is left empty. The backend looks up the missing coupon, gets None, and subtracts it from the subtotal. A check that only asks “did checkout return 201?” can be satisfied by patches that still get the order total wrong.',
        ],
      },
      {
        head: 'How a patch gets accepted',
        steps: [
          'A fresh Chromium session reproduces the failure. Project scenarios must fail the same way twice before any model is called.',
          'Meta’s muse-spark-1.3 gets the checkout’s business contract and the failing evidence, marked as untrusted, and returns a single-file diff.',
          'A policy check parses the patched file and rejects bare imports, dynamic execution and catch-all exception handlers before anything runs.',
          'The candidate runs in a Bubblewrap sandbox under cgroup v2 limits (512 MiB, 64 tasks, one CPU), which are read back from the kernel first.',
          'The browser journey and independently written business assertions run against it. A verified job is exported as a checksummed, script-free replay.',
        ],
      },
      {
        head: 'What the record shows',
        paras: [
          'Three live Meta trials on 31 October all verified on the first attempt, with a median of 10.5 seconds. On the authored corpus, a check that only looked for HTTP 201 accepted 5 of 6 wrong repairs; FaultLine accepted none, accepted both correct ones, and stopped three out-of-policy patches before they ran. 2,958 test executions passed at submission. Built for the Meta Global AI Developer Hackathon.',
        ],
      },
      {
        head: 'Limits',
        paras: [
          'One checkout route and ten seeded defects. A Meta run over the full corpus hasn’t been recorded. Isolation is namespaces and cgroups on a shared kernel, with no seccomp filter.',
        ],
      },
    ],
  },
  {
    id: 'isonade',
    title: 'Isonade',
    descriptor: 'A crypto market-making simulator written in Rust',
    group: 'quant',
    year: '2026',
    featured: true,
    result:
      'Replays order-book data at 389k–457k ticks a second to test quoting strategies. Its best strategy made $32.95 in an optimistic simulation and lost money in every window once fills were realistic, so I stopped the project.',
    stack: ['Rust', 'Python', 'NumPy'],
    repo: gh('HFT-Crypto-Experiment'),
    isPrivate: false,
    evidence: [
      { repo: 'HFT-Crypto-Experiment', path: 'proofs/results/ethusdc_results.json', note: 'Chart data' },
      { repo: 'HFT-Crypto-Experiment', path: 'proofs/README.md', note: 'Sealed test results and speed' },
      { repo: 'HFT-PLY', path: 'docs/RESEARCH_DOSSIER.md', private: true, note: 'Realistic-fill post-mortem' },
    ],
    note: 'V3 of the same strategy lost $109.56 on the same sealed tape.',
    artifacts: [
      {
        kind: 'chart',
        chart: 'isonade-equity',
        caption:
          'Optimistic simulation: profit and loss on the sealed 72-hour ETHUSDC test, 28–30 March 2024, with a pessimistic queue position but no trade-backed fills, 10 ms round trip, zero maker fee, $25,000 starting capital each. Data: proofs/results/ethusdc_results.json, downsampled from 4,323 points.',
      },
      {
        kind: 'table',
        title: 'The same strategy with realistic fills',
        head: ['Test', 'Setting', 'Result'],
        rows: [
          ['ETHUSDC, 28–30 Mar 2024', 'Trade-backed fills, measured delay, 1 bp fee', '−$10.22'],
          ['ETHUSDC, 28–30 Mar 2024', 'Wide delay stress, 2 bp fee', '−$19.53'],
          ['ETHUSDC, 26–27 Mar 2024', 'Trade-backed fills, measured delay, 1 bp fee', '−$22.49'],
          ['ETHUSDC, 26–27 Mar 2024', 'Wide delay stress, 2 bp fee', '−$23.13'],
          ['Paper run on live feeds, 30 Nov 2026', '100 maker fills, $149,917.85 turnover, 0 bp fee', '+$7.11'],
          ['Same run', 'At a 1 bp fee', '−$7.88'],
          ['Same run', '32 fills that landed while a cancel was in flight', '−$7.91'],
        ],
        caption: 'From the post-mortem in a private repository, checked against a local copy. These are the numbers that ended the project.',
      },
    ],
    sections: [
      {
        head: 'The question',
        paras: ['Could a small cross-market strategy make money quoting crypto perpetuals from a home internet connection?'],
      },
      {
        head: 'The simulator',
        paras: [
          'A discrete-event engine in Rust with fixed-point prices, separate exchange and client clocks, a cancel queue that can lose races, and a strictly pessimistic place in the queue. The strategy on top blends a one-second MLP with a five-second ridge regression over 28 features, plus two toxicity models that pull only the exposed quote. Every study runs train, then validate, then a sealed 72-hour test the model never saw.',
        ],
      },
      {
        head: 'In the simulator',
        paras: [
          'On the sealed ETHUSDC tape, the model strategy finished +$32.95 while a naive market maker lost $1,592.61. The deflated Sharpe probability was 0.452 on 92 fills, which isn’t evidence of an edge.',
        ],
      },
      {
        head: 'With realistic fills',
        paras: [
          'Requiring a real trade before counting a maker fill, and using measured delays, turned every ETHUSDC window negative. The engine handled a tick in 2.13 microseconds; the measured feed and cancel delay from home was 90–126 milliseconds, and quotes were picked off before cancels arrived. I closed the crypto work and moved to weather markets, where speed matters far less.',
        ],
      },
    ],
  },
  {
    id: 'chessbot',
    title: 'ChessBot',
    descriptor: 'A browser extension that reviews chess games with Stockfish 19',
    group: 'tools',
    year: '2026',
    featured: true,
    result:
      'Load a finished Chess.com game or any PGN and every move is graded and explained, with no server. Grades matched a depth-22 Stockfish reference on 116 of 144 decisions (v3.8.0 grade scale).',
    stack: ['JavaScript', 'WebAssembly', 'Stockfish 19'],
    repo: gh('ChessBot'),
    isPrivate: false,
    extraLinks: [{ label: 'Latest release', href: 'https://github.com/FrankieBiz/ChessBot/releases/latest' }],
    evidence: [
      { repo: 'ChessBot', path: 'docs/benchmarks.md', note: 'Benchmarks and how to reproduce them' },
      { repo: 'ChessBot', path: 'README.md', note: 'Features and privacy' },
    ],
    note: 'Grade agreement was measured on the v3.8.0 grade scale. The current release is v3.12.0.',
    artifacts: [
      {
        kind: 'image',
        size: 'wide',
        src: 'artifacts/chessbot-review',
        widths: [720, 1440],
        width: 1440,
        height: 900,
        alt: 'ChessBot reviewing a game: a chessboard with arrows on the left; on the right, a move card explaining that 6…Nf6 loses a pawn, with Stockfish’s top lines and an advantage chart.',
        caption: 'Reviewing the 1858 Opera Game: the move card names the mistake, Stockfish’s lines, how often players find a sound move, and the most tempting error.',
      },
      {
        kind: 'table',
        title: 'Benchmarks',
        head: ['Measurement', 'Result'],
        rows: [
          ['Grades matching a depth-22 Stockfish reference (144 decisions, v3.8.0 scale)', '116 exact; 142 on serious versus minor'],
          ['Find-rate forecast, Brier score on held-out Lichess games', '0.1305, down from 0.1569 in v3.3'],
          ['Same forecast on held-out Chess.com games', '0.1246, down from 0.1421 in v3.3'],
          ['Game accuracy versus Chess.com Game Review labels', '2.6 MAE held out (24 sides)'],
        ],
        caption: 'Copied from the README’s accuracy table; reproduction commands are in docs/benchmarks.md.',
      },
    ],
    sections: [
      {
        head: 'What it does',
        paras: [
          'Stockfish 19 runs in WebAssembly inside a Chrome or Firefox extension, up to four engines at once. A quick pass grades the whole game, then close calls are rechecked deeper in the background. Mistakes come back as practice after 1, 3, 7, 21 and 60 days, and a model trained on public-domain Lichess games estimates how often players find a sound move.',
        ],
      },
      {
        head: 'Choices in the code',
        paras: [
          'The coach names a tactic only when Stockfish’s line actually wins material or mates. The review button appears only after a Chess.com game is over and isn’t offered during a live game. AI explanations are off until you add your own key.',
        ],
      },
    ],
  },
  {
    id: 'hardset',
    title: 'Hardset',
    descriptor: 'An iOS app for logging weight training',
    group: 'apps',
    year: '2026',
    result: 'Log sets per machine and see weekly volume per muscle, marked with how confident the estimate is. 746 engine and storage tests pass on Linux; it hasn’t run on a physical iPhone yet.',
    stack: ['Swift', 'SwiftUI', 'SQLite', 'CloudKit'],
    repo: gh('hardset'),
    isPrivate: false,
    evidence: [
      { repo: 'hardset', path: 'README.md', note: 'Test counts, invariants, device status' },
      { repo: 'hardset', path: 'DECISIONS.md', note: 'Sign-out data-loss decision' },
    ],
    artifacts: [
      {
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
        caption: 'Release screenshots rendered by CI: logging a set with the rest timer running, and the weekly volume screen, which draws no target line because no weekly target is established.',
      },
    ],
    sections: [
      {
        head: 'What it does',
        paras: ['Local-first, CloudKit-synced, no accounts. It tracks load on the specific machines you use, counts sets per muscle fractionally, and labels estimates such as a one-rep max with a confidence level.'],
      },
      {
        head: 'How it’s tested',
        paras: [
          'The engine imports only Foundation, so 379 core tests and 367 storage tests run on Linux. A macOS runner compiles the app and widget, runs 148 snapshot and UI-logic tests, and drives lifter journeys in the Simulator. The README notes that swiftc -typecheck gave a false all-clear on actor-isolation errors, so concurrency changes are checked with swift build.',
        ],
      },
      {
        head: 'A decision',
        paras: ['The sync library’s default response to an iCloud sign-out erases local data. Hardset keeps an explicit implementation of that callback, recorded in DECISIONS.md as something that must not regress.'],
      },
      {
        head: 'Not yet',
        paras: ['CloudKit sync, AlarmKit alarms and a real StoreKit purchase are still on the device checklist.'],
      },
    ],
  },
  {
    id: 'kalshi-weather',
    title: 'HFT-PLY',
    descriptor: 'Research code for pricing Kalshi’s daily temperature markets',
    group: 'quant',
    year: '2026',
    result: 'Prices each temperature bracket from calibrated weather forecasts. A read-only audit matched settlement on all 814 checkable event-days. No orders placed; it is paper-only until it passes its own gates.',
    stack: ['Python', 'Decimal', 'NWP data'],
    isPrivate: true,
    evidence: [
      { repo: 'HFT-PLY', path: 'README.md', private: true },
      { repo: 'HFT-PLY', path: 'docs/RESEARCH_DOSSIER.md', private: true, note: 'Settlement audit, venue comparison' },
      { repo: 'HFT-PLY', path: 'python/hft_ply/fees.py', private: true, note: 'Fee formula' },
    ],
    artifacts: [
      {
        kind: 'chart',
        chart: 'kalshi-fee',
        caption:
          'Taker fee per 100 contracts across the price ladder, computed with the repository’s formula, round_up(0.07 × C × P × (1 − P)). The maker fee on these weather series is $0.',
      },
    ],
    sections: [
      {
        head: 'What it prices',
        paras: [
          'Kalshi lists daily high and low temperature ladders for US cities. The code prices each bracket from a calibrated multi-model forecast (CRPS-fitted EMOS), uses the market’s own ladder as the prior, and models the fee in whole cents, the climate day in local standard time, and the Celsius-to-Fahrenheit rounding at the station.',
        ],
      },
      {
        head: 'The audit',
        paras: [
          'For 12 series at 9 stations, 22 September to 29 November 2026, settlement matched the public NWS climate reports on 814 of 814 checkable event-days; 3 of the 817 had gaps in the public record. It found two parsing traps: one Los Angeles contract settled on bracket text (“70° to 71°”) instead of a number, and the public JSON reported Phoenix as missing on 27 September.',
        ],
      },
      {
        head: 'Status',
        paras: ['No orders and no API keys. Before anything authenticated it has to pass 60 unseen test days and 14–21 days of shadow paper trading.'],
      },
    ],
  },
  {
    id: 'preregistered',
    title: 'Pre-registered trading studies',
    descriptor: 'Three trading studies on SPY and NVDA with the decision rules fixed in advance',
    group: 'quant',
    year: '2026',
    result: 'A daily SPY trend system that records decisions without trading, plus two intraday spin-offs. None claims an edge; none trades real money.',
    stack: ['Python standard library', 'SQLite'],
    isPrivate: true,
    evidence: [
      { repo: 'hft-quant-platform', path: 'README.md', private: true },
      { repo: 'hft-quant-platform', path: 'studies/spy-daily-v1/PREREGISTRATION.md', private: true },
      { repo: 'HFTv2', path: 'README.md', private: true },
      { repo: 'nvda-intraday-research', path: 'README.md', private: true },
    ],
    artifacts: [
      {
        kind: 'table',
        head: ['Verdict', 'Condition, at 2× costs', 'Consequence'],
        rows: [
          ['Dominates', 'Return ≥ buy-and-hold and max drawdown ≤ buy-and-hold', 'Shadow it'],
          ['Risk-reducing', 'Lower return, but lower max drawdown', 'Shadow it only as a risk overlay'],
          ['Dominated', 'Max drawdown not lower than buy-and-hold', 'Reject the rule for this period'],
        ],
        caption: 'The verdict table from studies/spy-daily-v1, committed before any data was downloaded. A negative return blocks any shadow period.',
      },
    ],
    sections: [
      {
        head: 'Why intraday was dropped first',
        paras: ['A review on 5 October 2026 closed the intraday branch for my account: IBKR Lite has no API access, a cash account can only turn over about its capital each day, and order-flow signals showed no edge once the spread was paid.'],
      },
      {
        head: 'The SPY study',
        paras: [
          'Hold SPY while its dividend-adjusted price is above its moving average, cash otherwise. It records one frozen decision per trading day and never places an order. The data, periods, costs and verdict table were committed before any data was downloaded, and the holdout can be released exactly once. The write-up expects the rule not to beat holding SPY; its historical strength is smaller crashes.',
        ],
      },
      {
        head: 'Spin-offs',
        paras: ['A test of SPY’s last 30 minutes is a design with no code yet. A 15-second NVDA pullback strategy replays quotes to byte-identical reports; it made zero trades in two observed sessions and has no qualifying results.'],
      },
    ],
  },
  {
    id: 'hermes',
    title: 'Hermes Grants Studio',
    descriptor: 'An AI workspace that helps a small nonprofit prepare grant applications',
    group: 'tools',
    year: '2026',
    result: 'Four agents find funders, draft and fill forms from a verified fact vault. Only a person can verify a fact or press submit.',
    stack: ['Python', 'MCP', 'SQLite', 'Playwright'],
    isPrivate: true,
    evidence: [{ repo: 'hermes-grants-studio', path: 'README.md', private: true }],
    artifacts: [
      {
        kind: 'flow',
        steps: [
          { actor: 'Agent', action: 'Finds a funder, drafts, proposes vault values' },
          { actor: 'Person', action: 'Approves each fact', human: true },
          { actor: 'Actuator', action: 'Fills the portal form and screenshots it' },
          { actor: 'Person', action: 'Reviews the screenshot', human: true },
          { actor: 'Person', action: 'Presses submit', human: true },
        ],
        caption: 'The approval path from the README’s safety model. Steps in blue need a person. No screenshots: the repository holds an organization’s records.',
      },
    ],
    sections: [
      {
        head: 'What it does',
        paras: [
          'Grants, content, research and chief agents share a library and a vault of 104 fields in 13 sections. Drop in a PDF or spreadsheet and the model proposes field values, each quoted from the source with a confidence score. Packets turn approved facts into form-ready field sets and list what is missing.',
        ],
      },
      {
        head: 'What the agent cannot do',
        paras: ['Its 20 grant tools and 8 library tools only propose. Sending email, submitting a form and verifying its own facts are separate human actions.'],
      },
    ],
  },
  {
    id: 'whsdsc',
    title: 'Wharton Data Science Competition',
    descriptor: 'A hockey win-probability model for the Wharton High School Data Science Competition',
    group: 'competitions',
    year: '2026',
    result: 'Power rankings and matchup probabilities for a 32-team league. Reported 0.683 AUC in exploratory stratified CV; independent temporal validation pending.',
    stack: ['Python', 'pandas', 'scikit-learn', 'SciPy'],
    repo: gh('WHSDSC_2026'),
    isPrivate: false,
    evidence: [
      { repo: 'WHSDSC_2026', path: 'phase1d_methodology.txt', note: 'Method and reported AUC' },
      { repo: 'WHSDSC_2026', path: 'whsdsc_maximum_auc.py', note: 'Blend and its optimism note' },
      { repo: 'WHSDSC_2026', path: 'power_rankings.csv', note: 'Table data' },
      { repo: 'wharton-data-science-comp', path: 'README.md', private: true, note: 'Team members' },
    ],
    artifacts: [
      {
        kind: 'chart',
        chart: 'whsdsc-power',
        caption: 'Submitted power rankings for all 32 teams, a weighted blend of nine percentile-ranked metrics. Data: power_rankings.csv.',
      },
    ],
    sections: [
      {
        head: 'The task',
        paras: ['The 2026 competition provided 25,827 line-level records from a hockey league and asked for power rankings, win probabilities for the first-round matchups, and a measure of how much each team relies on its top line.'],
      },
      {
        head: 'My part',
        paras: ['A five-person team entry. I committed this repository: the game-level aggregation, feature engineering, models and submission files.'],
      },
      {
        head: 'The model',
        paras: [
          'Records rolled up into 1,312 game summaries and 208 features (margin-adjusted Elo, rolling expected-goals windows, opponent-adjusted xG, Bayesian-smoothed win rates), cut to 50, then a five-model blend with weights found by Nelder–Mead.',
        ],
      },
      {
        head: 'Result',
        paras: [
          'Reported 0.683 AUC in exploratory stratified CV; independent temporal validation pending. Features were selected using all labels before cross-validation, and the script itself notes the blended score is optimistic because the weights were fitted on the same out-of-fold predictions.',
        ],
      },
    ],
  },
  {
    id: 'gridiron',
    title: 'Gridiron GM',
    descriptor: 'A football management game for Roblox',
    group: 'games',
    year: '2026',
    result: 'Run a franchise over many seasons: draft, develop, upgrade facilities, keep your job. The simulation is deterministic and checked headless over 2,000 games.',
    stack: ['Luau', 'Rojo', 'React-lua', 'Lune'],
    repo: gh('gridiron-gm'),
    isPrivate: false,
    evidence: [{ repo: 'gridiron-gm', path: 'README.md' }],
    artifacts: [
      {
        kind: 'table',
        head: ['Headless check', 'What it plays'],
        rows: [
          ['lune run tests/sim.luau', '2,000 games: score distribution, favourite win rate, determinism'],
          ['lune run tests/season.luau', 'One full season, through to a champion'],
          ['lune run tests/dynasty.luau', 'Three seasons: aging, the draft, coaching credits, career grades'],
        ],
        caption: 'The three headless test scripts from the README. None of them needs Roblox Studio.',
      },
    ],
    sections: [
      {
        head: 'The game',
        paras: ['You manage the front office; the computer plays the games. Rookies come with hidden true ratings, players age and retire, facilities change the simulation, and owner expectations rise with a team’s prestige.'],
      },
      {
        head: 'How it’s built',
        paras: [
          'Written code-first in Luau, synced into Studio with Rojo. The engine is pure, drive-based and server-authoritative: the same seed gives the same game. The 2,000-game check reported about 23 points per team and favourites winning about 70%, and it is what I tune the engine against.',
        ],
      },
    ],
  },
  {
    id: 'beyond-limits',
    title: 'Beyond Limits Care Foundation',
    descriptor: 'A nonprofit planning free farm and equine therapy for children with special needs',
    group: 'nonprofit',
    year: '2025',
    result:
      'A registered 501(c)(3) planning free therapy sessions at The Village Farm. The first school cohort has no dates yet. I co-founded it and built its website.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Apache'],
    repo: gh('beyondlimitscarefoundation.org'),
    isPrivate: false,
    extraLinks: [{ label: 'Website', href: 'https://beyondlimitscarefoundation.org' }],
    evidence: [
      { repo: 'beyondlimitscarefoundation.org', path: 'index.html', note: 'Plans, funding and founders' },
      { repo: 'beyondlimitscarefoundation.org', path: '.htaccess', note: 'Apache configuration' },
    ],
    artifacts: [
      {
        kind: 'image',
        size: 'small',
        src: 'artifacts/blcf-site',
        widths: [640, 1280],
        width: 1280,
        height: 800,
        alt: 'The Beyond Limits Care Foundation homepage: a horse behind the heading “Free equine and sensory therapy for children with special needs”, a line saying free sessions are being planned at The Village Farm, and the registered 501(c)(3) status.',
        caption: 'The homepage, rendered from the site files at the pinned commit of its public repository.',
      },
    ],
    sections: [
      {
        head: 'Programs',
        paras: ['The plan is therapeutic riding and hands-on time with goats, sheep, ducks and bunnies at The Village Farm, free to families and funded through private donations, grants and business partnerships.'],
      },
      {
        head: 'My part',
        paras: ['Co-founder. I built and deployed the website: a multi-page site served by Apache, with pages for the programs, financials, contact and donations.'],
      },
    ],
  },
]

/** Smaller work, listed at the end without a write-up. */
export const shelf: ShelfItem[] = [
  {
    title: 'Apex OS',
    year: '2026',
    note: 'Canvas coursework ranked like an order book, split into 15–45 minute tasks by Meta Llama, with grades projected against a target. A second hackathon entry.',
    repo: gh('MetaHackathonApex'),
    isPrivate: false,
  },
  {
    title: 'Horizon',
    year: '2026',
    note: 'A weekly longevity review: Apple Health data against your own 56-day baselines, a deterministic rules engine, then one structured Claude call with a safety scan.',
    repo: gh('horizon'),
    isPrivate: false,
  },
  {
    title: 'Science-Based Lifting Atlas',
    year: '2026',
    note: 'An anatomy and exercise atlas where each claim links to its sources. 23 reviewed claims and 68 sources are compiled; none are published yet.',
    repo: gh('science-lifting-atlas'),
    isPrivate: false,
  },
  {
    title: 'Spotter',
    year: '2026',
    note: 'An on-device lifting coach that counts reps and tempo from the camera without sending frames off the phone. In progress; private repository.',
    isPrivate: true,
  },
  {
    title: 'ELOS for iOS',
    year: '2026',
    note: 'A training app with templates, splits, readiness check-ins and a friends feed, on Postgres with row-level security.',
    repo: gh('ELOS-iOS'),
    isPrivate: false,
  },
  {
    title: 'Olympus Arena',
    year: '2026',
    note: 'A real-time Greek-mythology quiz and battle game for the classroom. Private repository.',
    isPrivate: true,
  },
  {
    title: 'ExonQuantBot',
    year: '2025',
    note: 'My first trading bot, December 2025: RSS headlines scored with VADER sentiment, stored in SQLite, served by FastAPI, with rule-based signals for Exxon stock.',
    repo: gh('ExonQuantBot'),
    isPrivate: false,
  },
]
