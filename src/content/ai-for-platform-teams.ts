import type { ContentSection } from '@/content/types'

/*
 * Sections of /ai-for-platform-teams carried over from the original page. The
 * rest of the page is hand-built in its route.
 */

export const platformTeamFeatures: ContentSection[] = [
  {
    type: 'featureRow',
    title: 'Diagnose issues in real time',
    body: [
      {
        type: 'p',
        content: [
          'Stop losing hours combing through logs and YAML. Plural’s AI identifies the root cause, explains what happened, and shows you how to fix it.\n\nAnalyze logs, events, and configs as issues occur',
        ],
      },
      {
        type: 'p',
        content: ['Get clear explanations of what’s broken and why'],
      },
      {
        type: 'p',
        content: ['See supporting evidence behind every diagnostic'],
      },
      {
        type: 'p',
        content: [
          'Detect issues before they hit production with proactive alerting',
        ],
      },
    ],
    shot: 'insight-summary',
    layout: 'imageRight',
  },
  {
    type: 'featureRow',
    title: 'Ask anything, get answers',
    body: [
      {
        type: 'p',
        content: [
          'Plural’s interactive assistant is always on. It understands your environment and gives contextual responses to your questions — from basic Kubernetes concepts to advanced debugging.\n\nNatural language interface for troubleshooting',
        ],
      },
      {
        type: 'p',
        content: ['Explain errors, failures, or Kubernetes internals'],
      },
      {
        type: 'p',
        content: ['Surface trends and anomalies across your fleet'],
      },
      {
        type: 'p',
        content: [
          'Automated and secure RAG with live cluster data — not generic docs',
        ],
      },
    ],
    shot: 'ai-chat',
    layout: 'imageLeft',
  },
  {
    type: 'featureRow',
    title: 'Empower every team, not just experts',
    body: [
      {
        type: 'p',
        content: [
          'With the help of Plural AI you can democratize platform knowledge across your org.\n\nHelp developers self-serve infrastructure issues',
        ],
      },
      {
        type: 'p',
        content: ['Reduce bottlenecks on your platform team'],
      },
      {
        type: 'p',
        content: ['Make Kubernetes more accessible to every engineer'],
      },
      {
        type: 'p',
        content: ['Shorten onboarding time for new team members'],
      },
    ],
    shot: 'explain-with-ai',
    layout: 'imageRight',
  },
  {
    type: 'featureRow',
    title: 'Built for secure, enterprise-grade environments',
    body: [
      {
        type: 'p',
        content: [
          'Plural’s AI respects your boundaries. It’s designed for organizations that care deeply about security, compliance, and data integrity.\n\nIntegrates with OpenAI, Anthropic, Amazon Bedrock, and Google Vertex AI with a bring your own LLM approach',
        ],
      },
      {
        type: 'p',
        content: ['All cluster data stays within your environment'],
      },
      {
        type: 'p',
        content: ['Full RBAC enforcement and audit logging'],
      },
      {
        type: 'p',
        content: ['Agent-based deployment with egress-only traffic'],
      },
    ],
    links: [
      {
        label: 'Book a demo',
        href: '/contact#book-demo',
      },
    ],
    shot: 'secure-ai',
    layout: 'imageLeft',
  },
]

export const platformTeamProof: ContentSection[] = [
  {
    type: 'stats',
    eyebrow: 'Our Impact',
    items: [
      {
        value: '88%',
        label: 'Reduction in operational costs',
      },
      {
        value: '95%',
        label: 'Reduction in day-2 operations',
      },
      {
        value: '50%',
        label: 'Increased bandwidth for your engineers',
      },
      {
        value: '50%',
        label: 'ROI over 3 years',
      },
    ],
  },
  {
    type: 'testimonials',
    eyebrow: 'Client Voices',
    items: [
      {
        quote:
          'Plural has significantly enhanced our overall efficiency. It has reduced the time and effort required for cluster management, allowing our developers to focus more on innovation.',
        name: 'Head of Platform Service',
        title: 'Mott MacDonald',
      },
      {
        quote:
          'By adopting Plural for our Kubernetes management solution, we reduced our k8s upgrade cycles from 3 months to 1 day, enabling us to delegate responsibilities more effectively from principal engineers to a single mid-level engineer.',
        name: 'Director of DevOps',
        title: 'Leading Global Cyber Security Provider',
      },
      {
        quote:
          'The widespread adoption of Kubernetes has transformed how enterprises deploy and scale containerized applications. This presents new operational considerations. Plural has its eye on automation, security and addressing controls with large scale enterprises in mind.',
        name: 'Sean Leach',
        title: 'Capital One Ventures',
      },
    ],
  },
]

export const platformTeamResources = [
  {
    label: 'Blog',
    title: 'Running Kubernetes at the Edge with Plural: A Practical Guide',
    href: 'https://www.plural.sh/blog/running-kubernetes-at-the-edge-with-plural-a-practical-guide-2/',
  },
  {
    label: 'Blog',
    title: 'Product Update | April Edition',
    href: 'https://www.plural.sh/blog/product-updates-2/',
  },
  {
    label: 'Blog',
    title: "Introducing Flows: Your Team's Microservice Command Center",
    href: 'https://www.plural.sh/blog/introducing-flows-your-teams-microservice-command-center/',
  },
]
