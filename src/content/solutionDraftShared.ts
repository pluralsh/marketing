/*
 * Shared bits for the draft solution pages (fleet management, upgrades,
 * developers). Icon paths match the site's nav icons.
 */

export const solutionIcons = {
  git: 'M6 3v12 M6 21a3 3 0 1 0 0-6a3 3 0 0 0 0 6z M18 9a3 3 0 1 0 0-6a3 3 0 0 0 0 6z M18 9a9 9 0 0 1-9 9',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z',
  agent: 'M5 8h14v11H5z M12 4v4 M9 13h.01 M15 13h.01 M9 16h6',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z M9 12l2 2 4-4',
  layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
  up: 'M12 19V5 M5 12l7-7 7 7',
  check: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M8 12l3 3 5-6',
  catalog: 'M4 5h16v14H4z M4 9h16 M9 9v10',
}

/** Existing posts the site already links from its fleet and upgrade pages. */
export const sharedResources = [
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
    title: 'Introducing Flows: Your Team’s Microservice Command Center',
    href: 'https://www.plural.sh/blog/introducing-flows-your-teams-microservice-command-center/',
  },
]
