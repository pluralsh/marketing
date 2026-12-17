import type { ContentSection } from '@/content/types'

/*
 * Sections of /ai-for-platform-teams carried over from the original page. The
 * rest of the page is hand-built in its route.
 */

export const platformTeamProof: ContentSection[] = [
  {
    type: 'testimonials',
    eyebrow: 'Client voices',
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
