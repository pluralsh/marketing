export const devboxAnchors = [
  {
    eyebrow: '01',
    title: 'A real dev environment',
    body: 'A full VM with Docker, a multi-repo workspace, a browser, and a terminal, ready the moment it starts.',
    href: '#environment',
  },
  {
    eyebrow: '02',
    title: 'Autonomous, not unsupervised',
    body: 'Hours-long tasks run in a hardened sandbox with egress controls, so there’s no laptop or approval prompt in the loop.',
    href: '#autonomy',
  },
  {
    eyebrow: '03',
    title: 'Your agent, your credits',
    body: 'Claude Code, Codex, OpenCode, Pi, or Gemini, running on subscriptions you already pay for.',
    href: '#agents',
  },
  {
    eyebrow: '04',
    title: 'Your cloud, your context',
    body: 'Self-host anywhere on open source foundations, with Plural’s infrastructure knowledge built in.',
    href: '#cloud',
  },
]

export const devboxSessionSteps = [
  { kind: 'cmd', text: 'git -C payments-api checkout -b fuzz/ledger-parser' },
  { kind: 'cmd', text: 'docker compose up -d postgres redis' },
  { kind: 'cmd', text: 'go test -fuzz=FuzzLedgerParse -fuzztime=4h ./ledger' },
  {
    kind: 'note',
    text: 'fuzz: elapsed 3h12m · execs 418M · new interesting: 37',
  },
  { kind: 'ok', text: 'Crasher minimized · regression test added' },
] as const

export const devboxRepos = ['payments-api', 'ledger-sdk', 'infra-gitops']

export const environmentCards = [
  {
    title: 'A full VM, with Docker',
    body: 'Not a container with a shell bolted on. Build images, run Compose stacks, and test the way your engineers do.',
    lines: ['$ docker compose up -d', '✓ 4 services healthy'],
  },
  {
    title: 'Multi-repo workspace',
    body: 'Clone every service the change touches side by side, so agents can work across API, SDK, and config at once.',
    lines: ['~/payments-api', '~/ledger-sdk', '~/infra-gitops'],
  },
  {
    title: 'Browser and terminal built in',
    body: 'Drive a real browser for end-to-end checks, or drop into the terminal and take over the session yourself.',
    lines: ['$ npx playwright test', '✓ checkout.spec.ts'],
  },
]

export const egressRules = [
  { host: 'github.com', allowed: true },
  { host: 'registry.npmjs.org', allowed: true },
  { host: 'proxy.golang.org', allowed: true },
  { host: '*.unknown-paste.site', allowed: false },
]

export const harnesses = [
  'Claude Code',
  'Codex',
  'OpenCode',
  'Pi',
  'Gemini CLI',
]

export const subscriptions = [
  { name: 'Claude subscription', detail: 'Claude Code' },
  { name: 'ChatGPT subscription', detail: 'Codex' },
  { name: 'Your own API keys', detail: 'any harness' },
]

export const workbenchContext = [
  'Metrics, logs, and traces from your observability stack',
  'Cluster, service, and stack state across your fleet',
  'GitOps history and the repos that deploy each service',
  'Cloud inventory and vulnerability data',
]

export const devboxFaq = [
  {
    question: 'What is a Devbox?',
    answer:
      'A full cloud development environment for coding agents: a sandboxed VM with Docker, a multi-repo workspace, a browser, and a terminal. You hand it a task, and the agent works on it in the background until it’s done.',
  },
  {
    question: 'Which coding agents can I use?',
    answer:
      'Claude Code, Codex, OpenCode, Pi, and Gemini CLI. Sign in with an existing Claude or ChatGPT subscription, or bring your own API keys. Plural doesn’t lock you into its own agent.',
  },
  {
    question: 'How is it safe to let agents run without approvals?',
    answer:
      'Each Devbox is a strongly isolated VM, and egress controls decide which hosts it can reach. The blast radius is contained, so agents can run with full autonomy instead of stopping to ask for permission at every step.',
  },
  {
    question: 'Where do Devboxes run?',
    answer:
      'In any cloud you choose. Devboxes are built on Kubernetes and the open source Agent Substrate, and the whole Plural stack, control plane and data plane, can be self-hosted on your own network.',
  },
  {
    question: 'How do Devboxes relate to Workbenches?',
    answer:
      'A Devbox inherits the tools of the Workbench it’s attached to, including observability, infrastructure, and GitOps context. Agents use them directly, so you don’t need to build and secure your own MCP gateway.',
  },
]
