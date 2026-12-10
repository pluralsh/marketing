import { URLS } from '@/content/site'

export const devboxProblems = [
  'Complex work calls for a hands-on approach, since no agent gets it right every time.',
  'Long-running tasks keep you tied to your laptop or run without the guardrails you need.',
  'They force new tools and workflows, lack visibility into your infra, and fall short on security.',
]

export const devboxResources = [
  {
    label: 'Docs',
    title: 'Set up Devboxes on your clusters',
    href: 'https://docs.plural.sh/plural-features/workbenches/devboxes',
  },
  {
    label: 'Blog',
    title: 'Plural Workbenches: build your own agents for DevOps',
    href: URLS.workbenchesAnnouncement,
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
    question: 'Can I require approvals?',
    answer:
      'Yes. Each session has an autonomy level. Manual asks before every action that needs permission, Auto lets a reviewer approve safe actions and asks you about the rest, and Full approves everything. Because every Devbox runs in its own microVM behind egress policies, even fully autonomous runs stay contained.',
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
