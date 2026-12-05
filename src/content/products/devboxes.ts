import { devboxIcons } from '@/components/product/DevboxMock'

export const devboxAnchors = [
  {
    eyebrow: '01',
    title: 'Full dev environment',
    body: 'A VM with Docker, every repo the task touches, a terminal, and a browser.',
    href: '#environment',
  },
  {
    eyebrow: '02',
    title: 'Autonomous, but safe',
    body: 'Agents work for hours in a microVM sandbox with egress controls. No laptop, no approval clicks.',
    href: '#autonomy',
  },
  {
    eyebrow: '03',
    title: 'Any harness, your credits',
    body: 'Claude Code, Codex, OpenCode, Pi, or Gemini CLI, on subscriptions you already have.',
    href: '#agents',
  },
  {
    eyebrow: '04',
    title: 'Your cloud, your context',
    body: 'Self-host anywhere, with Plural’s knowledge of your infrastructure built in.',
    href: '#cloud',
  },
]

export const environmentCells = [
  {
    title: 'VM with Docker',
    body: 'Build images and run full Compose stacks, not just unit tests.',
    icon: 'M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01',
  },
  {
    title: 'Multi-repo workspace',
    body: 'Check out every service a change touches, side by side.',
    icon: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  },
  {
    title: 'Terminal and browser',
    body: 'Watch the agent work, test the UI, or take over the shell yourself.',
    icon: 'M4 17l6-5-6-5 M12 19h8',
  },
]

export const autonomyPoints = [
  {
    title: 'No laptop in the loop.',
    icon: devboxIcons.moon,
    body: 'Devboxes keep working in the background until the task is done. Check in from anywhere, or step in when an agent needs you.',
  },
  {
    title: 'MicroVM isolation.',
    icon: devboxIcons.chip,
    body: 'Every Devbox runs in its own microVM on Agent Substrate, isolated from your other workloads and from other Devboxes.',
  },
  {
    title: 'Egress policies.',
    icon: devboxIcons.globe,
    body: 'Allow the registries and APIs a task needs and block everything else, so an agent can’t reach what it shouldn’t.',
  },
]

export const devboxFaq = [
  {
    question: 'What is a Devbox?',
    answer:
      'A sandboxed VM that gives a coding agent a full development environment: Docker, a multi-repo workspace, a terminal, and a browser. You give it a task, and the agent works on it in the background until it’s done.',
  },
  {
    question: 'Which coding agents can I use?',
    answer:
      'Claude Code, Codex, OpenCode, Pi, and Gemini CLI. Sign in with an existing Claude or ChatGPT subscription, or use your own API keys. You choose the harness for each session.',
  },
  {
    question: 'How is it safe to run agents without approvals?',
    answer:
      'Each Devbox runs in its own microVM, and egress policies control which hosts it can reach. Because the blast radius is contained, agents can run with full autonomy instead of asking permission at every step.',
  },
  {
    question: 'Where do Devboxes run?',
    answer:
      'On Kubernetes clusters you choose, in any cloud, data center, or edge location. Devboxes are built on the CNCF project Agent Substrate, and all of Plural, including the control plane, can be self-hosted on your own network.',
  },
  {
    question: 'How do Devboxes relate to Workbenches?',
    answer:
      'Every Devbox belongs to a Workbench and inherits its tools for observability, infrastructure, and GitOps. Agents use them directly, with no MCP gateway for you to build or secure.',
  },
]
