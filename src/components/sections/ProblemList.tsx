import { Icon } from '@/components/ui/Icon'

/*
 * "The problem": a plain list of what goes wrong today. Text only, on
 * purpose: the problem section shouldn't compete with the product shots.
 */

const agentProblems = [
  'They need access your security team won’t approve.',
  'They see only pieces of your infrastructure, so they can’t fix issues end to end.',
  'They make changes no one reviews or can trace.',
]

export function ProblemList({ items = agentProblems }: { items?: string[] }) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {items.map((item) => (
        <li
          key={item}
          className="border-line flex items-start gap-4 border-b py-6 first:pt-0 last:border-b-0 last:pb-0"
        >
          <span
            aria-hidden="true"
            className="border-danger/40 bg-danger/10 text-danger flex size-8 shrink-0 items-center justify-center rounded-full border"
          >
            <Icon
              path="M7 7l10 10 M17 7L7 17"
              size={14}
            />
          </span>
          <span className="text-ink pt-0.5 text-xl leading-snug">{item}</span>
        </li>
      ))}
    </ul>
  )
}
