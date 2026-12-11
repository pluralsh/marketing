'use client'

import { motion, useReducedMotion } from 'motion/react'
import { type ReactNode, useEffect, useRef } from 'react'

import { cn } from '@/utils/cn'

import {
  ArrowLeftIcon,
  DropdownArrowIcon,
  KubernetesAltIcon,
  MoreIcon,
  PrOpenIcon,
  ReloadIcon,
} from '../consoleIcons'
import {
  actionButton,
  Check,
  Chip,
  doneButton,
  radius,
  type ShotTheme,
  Spinner,
  ui,
} from '../shotKit'
import { ConsoleWindow, type DemoStep, useConsoleDemo } from './ConsoleWindow'

/*
 * The IaC management hero: the console's Stacks area (pluralsh/console,
 * js/console/src/components/stacks), simplified. The stacks sidebar
 * (StacksEntry: type icon, name, repo URL, status icon), the stack's toolbar
 * tabs (Stacks.tsx getDirectory) with the Resync split button, the runs table
 * (StackRunsTable), and a run's page (run/Route.tsx): run tabs, header with
 * Cancel / Approve / Restart Run, Progress steps with logs (progress/Step.tsx),
 * Plan, and the sidecar (run/Sidecar.tsx).
 *
 * Story: a commit lands on prod-us-east, a run plans, waits for approval,
 * you approve, and it applies. Stack, repo, cluster and commit names are
 * illustrative (acme/infra, prod-us-east, mgmt-use1) and follow the IaC
 * snippet shots (StackRunsShot, StackPlanShot).
 *
 * Simplified: the run page keeps the stacks sidebar beside it (the console
 * shows it full width), the AI Insights tabs are left out, and the stack
 * State graph is drawn as plain resource nodes.
 */

/* ── Icons (pluralsh/console js/design-system icons) ──────────────────── */

type IconProps = { size?: number; className?: string }

function TerraformLogo({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 17"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10.7065 10.784L15.0799 8.26134V3.20801L10.7065 5.73601V10.784Z"
        fill="#4040B2"
      />
      <path
        d="M5.85333 3.20832L10.2267 5.73632V10.7843L5.85333 8.25898M1 5.44032L5.37333 7.96565V2.91498L1 0.389648M5.85333 13.8643L10.2267 16.3896V11.339L5.85333 8.81365"
        fill="#5C4EE5"
      />
    </svg>
  )
}

function PulumiLogo({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 106"
      fill="none"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M17.0724 58.8697C20.9836 56.6115 20.9901 49.3006 17.0869 42.5402C13.1837 35.7799 6.84888 32.1302 2.93767 34.3884C-0.973545 36.6466 -0.980047 43.9576 2.92315 50.7179C6.82634 57.4783 13.1612 61.1279 17.0724 58.8697ZM17.0958 73.3453C20.999 80.1057 20.9925 87.4166 17.0813 89.6748C13.17 91.933 6.83522 88.2833 2.93203 81.523C-0.971168 74.7627 -0.964668 67.4517 2.94655 65.1935C6.85776 62.9353 13.1926 66.585 17.0958 73.3453ZM43.7495 88.7551C47.6527 95.5154 47.6462 102.826 43.735 105.085C39.8238 107.343 33.4889 103.693 29.5857 96.9327C25.6826 90.1724 25.6891 82.8615 29.6003 80.6032C33.5115 78.345 39.8463 81.9947 43.7495 88.7551ZM43.7408 57.9504C47.644 64.7107 47.6375 72.0217 43.7263 74.2799C39.8151 76.5381 33.4803 72.8884 29.5771 66.1281C25.6739 59.3677 25.6804 52.0568 29.5916 49.7986C33.5028 47.5404 39.8377 51.1901 43.7408 57.9504Z"
        fill="#F26E7E"
      />
      <path
        fillRule="evenodd"
        d="M97.0612 50.7349C100.964 43.9746 100.958 36.6636 97.0467 34.4054C93.1355 32.1472 86.8007 35.7969 82.8975 42.5573C78.9943 49.3176 79.0008 56.6285 82.912 58.8868C86.8232 61.145 93.1581 57.4953 97.0612 50.7349ZM97.062 65.2032C100.973 67.4614 100.98 74.7723 97.0766 81.5327C93.1734 88.293 86.8385 91.9427 82.9273 89.6845C79.0161 87.4263 79.0096 80.1153 82.9128 73.355C86.816 66.5947 93.1508 62.945 97.062 65.2032ZM70.4136 80.5877C74.3249 82.8459 74.3314 90.1568 70.4282 96.9172C66.525 103.677 60.1901 107.327 56.2789 105.069C52.3677 102.811 52.3612 95.4998 56.2644 88.7395C60.1676 81.9791 66.5024 78.3294 70.4136 80.5877ZM70.3986 49.7897C74.3098 52.0479 74.3163 59.3589 70.4131 66.1192C66.5099 72.8796 60.1751 76.5293 56.2638 74.2711C52.3526 72.0129 52.3461 64.7019 56.2493 57.9416C60.1525 51.1812 66.4873 47.5315 70.3986 49.7897Z"
        fill="#8A3391"
      />
      <path
        fillRule="evenodd"
        d="M64.1222 8.17769C64.1222 12.6941 57.7939 16.3554 49.9875 16.3554C42.1811 16.3554 35.8528 12.6941 35.8528 8.17769C35.8528 3.66127 42.1811 0 49.9875 0C57.7939 0 64.1222 3.66127 64.1222 8.17769ZM37.474 23.5464C37.474 28.0628 31.1457 31.7241 23.3393 31.7241C15.5329 31.7241 9.20459 28.0628 9.20459 23.5464C9.20459 19.03 15.5329 15.3687 23.3393 15.3687C31.1457 15.3687 37.474 19.03 37.474 23.5464ZM76.6705 31.7241C84.4769 31.7241 90.8052 28.0628 90.8052 23.5464C90.8052 19.03 84.4769 15.3687 76.6705 15.3687C68.8641 15.3687 62.5358 19.03 62.5358 23.5464C62.5358 28.0628 68.8641 31.7241 76.6705 31.7241ZM64.1222 38.9496C64.1222 43.466 57.7939 47.1272 49.9875 47.1272C42.1811 47.1272 35.8528 43.466 35.8528 38.9496C35.8528 34.4332 42.1811 30.7719 49.9875 30.7719C57.7939 30.7719 64.1222 34.4332 64.1222 38.9496Z"
        fill="#F7BF2A"
      />
    </svg>
  )
}

function AnsibleLogo({ size = 16 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      aria-hidden="true"
    >
      <path
        fill="#EE0000"
        d="m260.8456726 115.0143204 89.6253662 221.2051086-135.3775177-106.6378097zm251.1543274 140.9856796c0 196.3383179-214.0074463 319.7159424-384.2888794 221.546814s-170.2814941-344.9244995-.000061-443.093689 384.2889404 25.2085571 384.2889404 221.546875zm-91.9366455 131.1765747-137.861969-331.7742691c-7.2346802-19.6264496-35.9119873-19.2634583-43.3018036 0l-151.3127746 363.9148026h51.7616882l59.8983765-150.0432129 178.7501678 144.4087219c21.8892822 20.6537475 53.0055542-.0903931 42.0663147-26.5060425z"
      />
    </svg>
  )
}

/** StackRunIcon / StackRunPendingIcon / StackRunCanceledIcon. */
function RunIcon({ status, size = 16 }: { status: Status } & IconProps) {
  const top =
    status === 'pending_approval' ? (
      <path
        d="M8 1a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM6.5 4.9a.4.4 0 1 1 0-.8.4.4 0 0 1 0 .8Zm1.5 0a.4.4 0 1 1 0-.8.4.4 0 0 1 0 .8Zm1.5 0a.4.4 0 1 1 0-.8.4.4 0 0 1 0 .8Z"
        fill="currentColor"
      />
    ) : status === 'failed' || status === 'cancelled' ? (
      <rect
        x="4.85"
        y="1.35"
        width="6.3"
        height="6.3"
        rx="1"
        fill="currentColor"
      />
    ) : (
      <path
        d="M14 4.9 8 8.4v-7l6 3.5Z"
        fill="currentColor"
        stroke="currentColor"
        strokeLinejoin="round"
      />
    )
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      {top}
      <path
        d="M2 8l5.9 3.44a.2.2 0 0 0 .2 0L14 8M2 11.5l5.9 3.44a.2.2 0 0 0 .2 0L14 11.5"
        stroke="currentColor"
        strokeLinecap="round"
      />
    </svg>
  )
}

function GitCommitIcon({ size = 12 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M0 8.4c0 .3.2.5.5.5h4.3a3.3 3.3 0 0 1 0-1H.5c-.3 0-.5.2-.5.5ZM15.5 8.9c.3 0 .5-.2.5-.5s-.2-.5-.5-.5h-4.3a3.3 3.3 0 0 1 0 1h4.3Z" />
      <path
        fillRule="evenodd"
        d="M11.25 8.4a3.25 3.25 0 1 1-6.5 0 3.25 3.25 0 0 1 6.5 0ZM8 10.6a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z"
      />
    </svg>
  )
}

function CaretRight({ size = 12, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <path
        d="m5 2 6 6-6 6"
        stroke="currentColor"
      />
    </svg>
  )
}

function SearchIcon({ size = 12 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="7"
        cy="7"
        r="4.75"
      />
      <path d="m10.5 10.5 4 4" />
    </svg>
  )
}

function FiltersIcon({ size = 14 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2 4h12M4.5 8h7M7 12h2" />
    </svg>
  )
}

/** The sidebar's status icons (StackStatusChipAlt). */
function StatusIcon({ status }: { status: Status }) {
  const label = statusLabel[status]
  if (status === 'running')
    return (
      <span
        role="img"
        aria-label={label}
        className="flex size-[18px] items-center justify-center"
      >
        <Spinner />
      </span>
    )
  const path = {
    successful:
      'M7 10.7 4.5 8.2l.7-.7L7 9.3l3.8-3.8.7.7L7 10.7ZM8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm0 13A6 6 0 1 1 8 2a6 6 0 0 1 0 12Z',
    failed:
      'M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm2.7 10.5L4.5 5.3l.8-.8 6.2 6.2-.8.8Z',
    pending_approval:
      'M1.7 12.3c-.7 1.1.2 2.6 1.5 2.6h11.6c1.3 0 2.2-1.5 1.5-2.6L10.6 2.6c-.7-1.1-2.4-1.1-3 0L1.7 12.3ZM7.4 10.1h1.2V4.5H7.4v5.6Zm.6 1.5a.86.86 0 1 0 0 1.7.86.86 0 0 0 0-1.7Z',
    queued: '',
    cancelled: 'M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1ZM5 7.5h6v1H5v-1Z',
  }[status]
  const color = {
    successful: 'text-(--s-success)',
    failed: 'text-(--s-danger)',
    pending_approval: 'text-(--s-warning-line)',
    queued: ui.xlight,
    cancelled: ui.xlight,
  }[status]
  return (
    <svg
      role="img"
      aria-label={label}
      width={18}
      height={18}
      viewBox="0 0 16 16"
      className={cn('shrink-0', color)}
    >
      {status === 'queued' ? (
        <circle
          cx="8"
          cy="8"
          r="6.5"
          fill="none"
          stroke="currentColor"
          strokeDasharray="2 1.4"
        />
      ) : (
        <path
          d={path}
          fill="currentColor"
          fillRule="evenodd"
        />
      )}
    </svg>
  )
}

/* ── Data ─────────────────────────────────────────────────────────────── */

type StackType = 'terraform' | 'pulumi' | 'ansible'
type Status =
  | 'queued'
  | 'running'
  | 'pending_approval'
  | 'successful'
  | 'failed'
  | 'cancelled'
type StepStatus = 'pending' | 'running' | 'successful' | 'failed'

/** StackStatusChip labels and severities. */
const statusLabel: Record<Status, string> = {
  queued: 'Queued',
  running: 'Running',
  pending_approval: 'Pending approval',
  successful: 'Succeeded',
  failed: 'Failed',
  cancelled: 'Cancelled',
}
const statusTone = {
  queued: 'neutral',
  running: 'info',
  pending_approval: 'warning',
  successful: 'success',
  failed: 'danger',
  cancelled: 'neutral',
} as const

const typeLabel: Record<StackType, string> = {
  terraform: 'Terraform',
  pulumi: 'Pulumi',
  ansible: 'Ansible',
}

function TypeIcon({ type, size = 14 }: { type: StackType; size?: number }) {
  if (type === 'pulumi') return <PulumiLogo size={size} />
  if (type === 'ansible') return <AnsibleLogo size={size} />
  return <TerraformLogo size={size} />
}

type Step = { cmd: string; status: StepStatus; logs: string[] }

type Run = {
  id: string
  message: string
  sha: string
  when: string
  status: Status
  steps: Step[]
  plan?: string[]
  approval?: boolean
  approved?: boolean
}

type Stack = {
  id: string
  type: StackType
  repo: string
  folder: string
  ref: string
  cluster: string
  tag: string
  status: Status
  runs: Run[]
  resources?: [string, string][]
  outputs?: [string, string, boolean?][]
  variables: [string, string][]
  env: [string, string, boolean?][]
  prs: { title: string; status: 'Open' | 'Merged' | 'Closed' }[]
}

const tfInit = [
  'Initializing the backend...',
  'Successfully configured the backend "s3"!',
  'Initializing provider plugins...',
  '- Installing hashicorp/aws v5.82.2...',
  'Terraform has been successfully initialized!',
]

const tfSteps = (
  plan: string[],
  apply: string[],
  s: [StepStatus, StepStatus, StepStatus]
): Step[] => [
  { cmd: 'terraform init -upgrade', status: s[0], logs: tfInit },
  { cmd: 'terraform plan -out=terraform.tfplan', status: s[1], logs: plan },
  { cmd: 'terraform apply terraform.tfplan', status: s[2], logs: apply },
]

/* The live run: a commit on main bumps the node pool. */
const LIVE_ID = 'e4b7c2d9'
const livePlan = [
  'module.eks.aws_eks_cluster.this: Refreshing state... [id=prod-us-east]',
  'module.eks.aws_eks_node_group.general: Refreshing state...',
  '',
  'Terraform will perform the following actions:',
  '',
  '  # module.eks.aws_eks_node_group.general will be updated in-place',
  '  ~ resource "aws_eks_node_group" "general" {',
  '        id      = "prod-us-east:general"',
  '      ~ version = "1.30" -> "1.31"',
  '    }',
  '',
  'Plan: 0 to add, 1 to change, 0 to destroy.',
]
const liveApply = [
  'module.eks.aws_eks_node_group.general: Modifying...',
  'module.eks.aws_eks_node_group.general: Still modifying... [5m0s elapsed]',
  'module.eks.aws_eks_node_group.general: Modifications complete after 6m12s',
  '',
  'Apply complete! Resources: 0 added, 1 changed, 0 destroyed.',
  '',
  'Outputs:',
  'node_group_version = "1.31"',
]

type Live = 'none' | 'planning' | 'approval' | 'applying' | 'done' | 'cancelled'

function liveRun(live: Live): Run {
  const status: Status =
    live === 'approval'
      ? 'pending_approval'
      : live === 'done'
        ? 'successful'
        : live === 'cancelled'
          ? 'cancelled'
          : 'running'
  const plan: StepStatus = live === 'planning' ? 'running' : 'successful'
  const apply: StepStatus =
    live === 'applying' ? 'running' : live === 'done' ? 'successful' : 'pending'
  return {
    id: LIVE_ID,
    message: 'Bump node pool to 1.31',
    sha: '4f2a9c1',
    when: 'just now',
    status,
    approval: true,
    approved: live === 'applying' || live === 'done',
    plan: live === 'planning' ? undefined : livePlan,
    steps: tfSteps(livePlan, liveApply, ['successful', plan, apply]),
  }
}

function doneRun(
  id: string,
  message: string,
  sha: string,
  when: string,
  plan: string[],
  summary: string
): Run {
  return {
    id,
    message,
    sha,
    when,
    status: 'successful',
    approval: true,
    approved: true,
    plan,
    steps: tfSteps(
      plan,
      ['', summary],
      ['successful', 'successful', 'successful']
    ),
  }
}

const stacks: Stack[] = [
  {
    id: 'prod-us-east',
    type: 'terraform',
    repo: 'https://github.com/acme/infra.git',
    folder: 'terraform/prod-us-east',
    ref: 'main',
    cluster: 'mgmt-use1',
    tag: 'env:prod',
    status: 'successful',
    runs: [
      doneRun(
        '9b1e07d3',
        'Add NAT gateway to private subnets',
        '9b1e07d',
        '2h ago',
        [
          '  # aws_nat_gateway.private["a"] will be created',
          '  + resource "aws_nat_gateway" "private" {',
          '      + subnet_id = "subnet-0a41c2"',
          '    }',
          '',
          'Plan: 3 to add, 0 to change, 0 to destroy.',
        ],
        'Apply complete! Resources: 3 added, 0 changed, 0 destroyed.'
      ),
      {
        id: 'a3c55e21',
        message: 'Rotate KMS key alias',
        sha: 'a3c55e2',
        when: '5h ago',
        status: 'failed',
        approval: true,
        steps: tfSteps(
          [
            'aws_kms_alias.eks: Refreshing state...',
            '',
            'Error: creating KMS Alias (alias/prod-us-east-eks):',
            'AlreadyExistsException: An alias with the name already exists',
          ],
          [],
          ['successful', 'failed', 'pending']
        ),
      },
      doneRun(
        '0a8c0ab6',
        'Fix default chart version',
        '0a8c0ab',
        '1d ago',
        [
          '  # helm_release.ingress will be updated in-place',
          '  ~ resource "helm_release" "ingress" {',
          '      ~ version = "4.11.2" -> "4.11.3"',
          '    }',
          '',
          'Plan: 0 to add, 1 to change, 0 to destroy.',
        ],
        'Apply complete! Resources: 0 added, 1 changed, 0 destroyed.'
      ),
      doneRun(
        '7d21f0c8',
        'Tag private subnets for Karpenter',
        '7d21f0c',
        '2d ago',
        [
          '  # aws_subnet.private["a"] will be updated in-place',
          '  ~ resource "aws_subnet" "private" {',
          '      ~ tags = {',
          '          + "karpenter.sh/discovery" = "prod-us-east"',
          '        }',
          '    }',
          '',
          'Plan: 0 to add, 3 to change, 0 to destroy.',
        ],
        'Apply complete! Resources: 0 added, 3 changed, 0 destroyed.'
      ),
    ],
    resources: [
      ['module.vpc', 'aws_vpc'],
      ['module.eks', 'aws_eks_cluster'],
      ['module.eks.general', 'aws_eks_node_group'],
      ['aws_nat_gateway.private', 'aws_nat_gateway'],
      ['aws_kms_key.eks', 'aws_kms_key'],
      ['helm_release.ingress', 'helm_release'],
    ],
    outputs: [
      ['cluster_name', 'prod-us-east'],
      ['cluster_endpoint', 'https://4F1C.gr7.us-east-1.eks.amazonaws.com'],
      ['node_group_version', '1.30'],
      ['kubeconfig', '', true],
    ],
    variables: [
      ['cluster_name', 'prod-us-east'],
      ['region', 'us-east-1'],
      ['node_group_size', '6'],
    ],
    env: [
      ['AWS_REGION', 'us-east-1'],
      ['TF_VAR_db_password', '', true],
    ],
    prs: [
      { title: 'Bump node pool to 1.31', status: 'Merged' },
      { title: 'Enable control plane logging', status: 'Open' },
    ],
  },
  {
    id: 'network-core',
    type: 'terraform',
    repo: 'https://github.com/acme/infra.git',
    folder: 'terraform/network-core',
    ref: 'main',
    cluster: 'mgmt-use1',
    tag: 'env:prod',
    status: 'successful',
    runs: [
      doneRun(
        '5c0e9a17',
        'Peer the shared services VPC',
        '5c0e9a1',
        '3h ago',
        [
          '  # aws_vpc_peering_connection.shared will be created',
          '  + resource "aws_vpc_peering_connection" "shared" {',
          '      + auto_accept = true',
          '    }',
          '',
          'Plan: 1 to add, 0 to change, 0 to destroy.',
        ],
        'Apply complete! Resources: 1 added, 0 changed, 0 destroyed.'
      ),
      doneRun(
        '2be8d4f0',
        'Open 443 to the ingress subnets',
        '2be8d4f',
        '3d ago',
        ['Plan: 1 to add, 0 to change, 0 to destroy.'],
        'Apply complete! Resources: 1 added, 0 changed, 0 destroyed.'
      ),
    ],
    resources: [
      ['aws_vpc.shared', 'aws_vpc'],
      ['aws_vpc_peering_connection.shared', 'aws_vpc_peering_connection'],
      ['aws_route53_zone.internal', 'aws_route53_zone'],
    ],
    outputs: [
      ['vpc_id', 'vpc-0c19e4a7'],
      ['private_zone', 'internal.acme.dev'],
    ],
    variables: [['cidr', '10.20.0.0/16']],
    env: [['AWS_REGION', 'us-east-1']],
    prs: [{ title: 'Peer the shared services VPC', status: 'Merged' }],
  },
  {
    id: 'payments-db',
    type: 'pulumi',
    repo: 'https://github.com/acme/payments-infra.git',
    folder: 'pulumi/rds',
    ref: 'main',
    cluster: 'mgmt-use1',
    tag: 'env:prod',
    status: 'successful',
    runs: [
      {
        id: 'c81f30b2',
        message: 'Add read replica',
        sha: 'c81f30b',
        when: '6h ago',
        status: 'successful',
        approval: true,
        approved: true,
        plan: [
          'Previewing update (prod):',
          '  + aws:rds:Instance payments-replica create',
          'Resources:',
          '    + 1 to create',
          '    12 unchanged',
        ],
        steps: [
          {
            cmd: 'pulumi login s3://acme-pulumi-state',
            status: 'successful',
            logs: ['Logged in to s3://acme-pulumi-state'],
          },
          {
            cmd: 'pulumi preview --stack prod',
            status: 'successful',
            logs: [
              'Previewing update (prod):',
              '  + aws:rds:Instance payments-replica create',
              'Resources: + 1 to create, 12 unchanged',
            ],
          },
          {
            cmd: 'pulumi up --yes --stack prod',
            status: 'successful',
            logs: ['Resources: + 1 created, 12 unchanged', 'Duration: 9m41s'],
          },
        ],
      },
    ],
    resources: [
      ['payments-primary', 'aws:rds:Instance'],
      ['payments-replica', 'aws:rds:Instance'],
      ['payments-subnets', 'aws:rds:SubnetGroup'],
    ],
    outputs: [
      ['primary_endpoint', 'payments-primary.c9x.us-east-1.rds.amazonaws.com'],
      ['password', '', true],
    ],
    variables: [['instance_class', 'db.r6g.large']],
    env: [['PULUMI_CONFIG_PASSPHRASE', '', true]],
    prs: [{ title: 'Add read replica', status: 'Merged' }],
  },
  {
    id: 'bastion-hosts',
    type: 'ansible',
    repo: 'https://github.com/acme/ops-playbooks.git',
    folder: 'ansible/bastion',
    ref: 'main',
    cluster: 'mgmt-use1',
    tag: 'env:prod',
    status: 'queued',
    runs: [
      {
        id: 'f02a6d55',
        message: 'Harden sshd config',
        sha: 'f02a6d5',
        when: '1m ago',
        status: 'queued',
        steps: [
          {
            cmd: 'ansible-playbook -i inventory site.yml',
            status: 'pending',
            logs: [],
          },
        ],
      },
      {
        id: '64b1e9c3',
        message: 'Rotate host keys',
        sha: '64b1e9c',
        when: '4d ago',
        status: 'successful',
        steps: [
          {
            cmd: 'ansible-playbook -i inventory site.yml',
            status: 'successful',
            logs: [
              'PLAY [bastion] ****************************************',
              'TASK [rotate host keys] *******************************',
              'changed: [bastion-a]',
              'changed: [bastion-b]',
              'PLAY RECAP ********************************************',
              'bastion-a : ok=12 changed=2 failed=0',
              'bastion-b : ok=12 changed=2 failed=0',
            ],
          },
        ],
      },
    ],
    variables: [['ssh_port', '22']],
    env: [['ANSIBLE_HOST_KEY_CHECKING', 'False']],
    prs: [{ title: 'Harden sshd config', status: 'Open' }],
  },
  {
    id: 'staging-us-east',
    type: 'terraform',
    repo: 'https://github.com/acme/infra.git',
    folder: 'terraform/staging-us-east',
    ref: 'main',
    cluster: 'mgmt-use1',
    tag: 'env:staging',
    status: 'failed',
    runs: [
      {
        id: 'b7e3a90f',
        message: 'Shrink staging node group',
        sha: 'b7e3a90',
        when: '1h ago',
        status: 'failed',
        steps: tfSteps(
          [
            'Error: updating EKS Node Group (staging-us-east:general):',
            'InvalidParameterException: Minimum capacity 4 cannot be',
            'greater than desired size 2',
          ],
          [],
          ['successful', 'failed', 'pending']
        ),
      },
    ],
    resources: [
      ['module.eks', 'aws_eks_cluster'],
      ['module.eks.general', 'aws_eks_node_group'],
    ],
    outputs: [['cluster_name', 'staging-us-east']],
    variables: [['node_group_size', '2']],
    env: [['AWS_REGION', 'us-east-1']],
    prs: [{ title: 'Shrink staging node group', status: 'Merged' }],
  },
]

const LIVE_STACK = 'prod-us-east'

/** Stacks.tsx getDirectory (AI Insights left out). */
type StackTab =
  | 'runs'
  | 'prs'
  | 'state'
  | 'output'
  | 'variables'
  | 'environment'
  | 'files'
  | 'job'
  | 'configuration'

const stackTabs: { id: StackTab; label: string; iac?: boolean }[] = [
  { id: 'runs', label: 'Runs' },
  { id: 'prs', label: 'PRs' },
  { id: 'state', label: 'State', iac: true },
  { id: 'output', label: 'Output', iac: true },
  { id: 'variables', label: 'Variables' },
  { id: 'environment', label: 'Environment' },
  { id: 'files', label: 'Files' },
  { id: 'job', label: 'Job' },
  { id: 'configuration', label: 'Configuration' },
]

/** run/Header.tsx getStackRunDirectory (Insights and Violations left out). */
type RunTab =
  | 'progress'
  | 'repository'
  | 'state'
  | 'plan'
  | 'output'
  | 'job'
  | 'cost'

function runTabsFor(run: Run): { id: RunTab; label: string }[] {
  const applied = run.status === 'successful' && !!run.plan
  return [
    { id: 'progress' as const, label: 'Progress' },
    { id: 'repository' as const, label: 'Repository' },
    ...(applied ? [{ id: 'state' as const, label: 'State' }] : []),
    ...(run.plan ? [{ id: 'plan' as const, label: 'Plan' }] : []),
    ...(applied ? [{ id: 'output' as const, label: 'Output' }] : []),
    { id: 'job' as const, label: 'Job' },
    { id: 'cost' as const, label: 'Cost' },
  ]
}

/* ── State and script ─────────────────────────────────────────────────── */

type DemoState = {
  stack: string
  tab: StackTab
  run: string | null
  runTab: RunTab
  live: Live
  query: string
  filters: boolean
  tag: string | null
  menu: 'run' | 'more' | null
  open: Record<string, boolean>
}

const initial: DemoState = {
  stack: LIVE_STACK,
  tab: 'runs',
  run: null,
  runTab: 'progress',
  live: 'none',
  query: '',
  filters: false,
  tag: null,
  menu: null,
  open: {},
}

/** Reduced motion: the run waiting on you, with its plan open. */
const still: DemoState = {
  ...initial,
  run: LIVE_ID,
  runTab: 'plan',
  live: 'approval',
}

const script: DemoStep<DemoState>[] = [
  { ms: 2000 },
  {
    ms: 1500,
    target: 'run-new',
    apply: (s) => ({ ...s, live: 'planning' }),
  },
  {
    ms: 3000,
    target: 'run-new',
    press: true,
    apply: (s) => ({ ...s, run: LIVE_ID, runTab: 'progress' }),
  },
  {
    ms: 900,
    target: 'tab-plan',
    apply: (s) => ({ ...s, live: 'approval' }),
  },
  {
    ms: 2600,
    target: 'tab-plan',
    press: true,
    apply: (s) => ({ ...s, runTab: 'plan' }),
  },
  { ms: 900, target: 'approve' },
  {
    ms: 2800,
    target: 'approve',
    press: true,
    apply: (s) => ({ ...s, live: 'applying', runTab: 'progress' }),
  },
  { ms: 3400, apply: (s) => ({ ...s, live: 'done' }) },
]

const terminal = (s: Status) =>
  s === 'successful' || s === 'failed' || s === 'cancelled'

/* ── The window ──────────────────────────────────────────────────────── */

export function StacksDesktop({
  theme = 'dark',
  className,
}: {
  theme?: ShotTheme
  className?: string
}) {
  const demo = useConsoleDemo(initial, script)
  const reduced = !!useReducedMotion()
  const s = reduced && demo.s === initial ? still : demo.s
  const { setS, auto, width } = demo

  const full = width >= 960 // sidebar, stack page
  const sidecar = width >= 1080 // the run's sidecar
  const narrow = width < 640 // single column

  /** Real input pins the demo; reduced motion starts from the still. */
  const act = (change: (p: DemoState) => DemoState) =>
    demo.act((p) => change(reduced && p === initial ? still : p))

  // Once pinned, the live run moves on by itself.
  useEffect(() => {
    if (auto) return
    const next: Partial<Record<Live, Live>> = {
      planning: 'approval',
      applying: 'done',
    }
    const to = next[demo.s.live]
    if (!to) return
    const t = setTimeout(
      () => setS((p) => (p.live === demo.s.live ? { ...p, live: to } : p)),
      2600
    )
    return () => clearTimeout(t)
  }, [auto, demo.s.live, setS])

  const stack = stacks.find((x) => x.id === s.stack) ?? stacks[0]
  const runs =
    stack.id === LIVE_STACK && s.live !== 'none'
      ? [liveRun(s.live), ...stack.runs]
      : stack.runs
  const run = s.run ? runs.find((r) => r.id === s.run) : undefined
  const stackStatus = (x: Stack): Status =>
    x.id === LIVE_STACK && s.live !== 'none' ? liveRun(s.live).status : x.status

  const trigger = () =>
    act((p) =>
      p.stack === LIVE_STACK &&
      (p.live === 'none' || p.live === 'done' || p.live === 'cancelled')
        ? { ...p, live: 'planning', tab: 'runs', run: null, menu: null }
        : { ...p, menu: null }
    )

  const crumbs = run
    ? ['stacks', stack.id, 'runs', run.id]
    : ['stacks', stack.id, s.tab]

  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      className={className}
      label="Interactive Stacks demo"
      section="stacks"
      crumbs={crumbs}
      height={600}
    >
      {full && (
        <StackSidebar
          s={s}
          status={stackStatus}
          onQuery={(query) => act((p) => ({ ...p, query }))}
          onFilters={() => act((p) => ({ ...p, filters: !p.filters }))}
          onTag={(tag) =>
            act((p) => ({ ...p, tag: p.tag === tag ? null : tag }))
          }
          onOpen={(id) =>
            act((p) => ({ ...p, stack: id, run: null, menu: null }))
          }
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        {!full && (
          <StackPicker
            stack={stack}
            status={stackStatus(stack)}
            onPick={(id) =>
              act((p) => ({ ...p, stack: id, run: null, menu: null }))
            }
          />
        )}
        {run ? (
          <RunPage
            s={s}
            run={run}
            stack={stack}
            sidecar={sidecar}
            narrow={narrow}
            onBack={() => act((p) => ({ ...p, run: null }))}
            onTab={(runTab) => act((p) => ({ ...p, runTab }))}
            onApprove={() => act((p) => ({ ...p, live: 'applying' }))}
            onCancel={() => act((p) => ({ ...p, live: 'cancelled' }))}
            onRestart={() =>
              act((p) => ({ ...p, live: 'planning', runTab: 'progress' }))
            }
            onFold={(key, open) =>
              act((p) => ({ ...p, open: { ...p.open, [key]: open } }))
            }
          />
        ) : (
          <StackPage
            s={s}
            stack={stack}
            runs={runs}
            narrow={narrow}
            onTab={(tab) => act((p) => ({ ...p, tab, menu: null }))}
            onRun={(id) =>
              act((p) => ({ ...p, run: id, runTab: 'progress', menu: null }))
            }
            onMenu={(menu) =>
              act((p) => ({ ...p, menu: p.menu === menu ? null : menu }))
            }
            onTrigger={trigger}
          />
        )}
      </div>
    </ConsoleWindow>
  )
}

/* ── Sidebar (Stacks.tsx, StacksEntry.tsx) ───────────────────────────── */

function StackSidebar({
  s,
  status,
  onQuery,
  onFilters,
  onTag,
  onOpen,
}: {
  s: DemoState
  status: (x: Stack) => Status
  onQuery: (q: string) => void
  onFilters: () => void
  onTag: (tag: string) => void
  onOpen: (id: string) => void
}) {
  const q = s.query.trim().toLowerCase()
  const shown = stacks.filter(
    (x) => (!q || x.id.includes(q)) && (!s.tag || x.tag === s.tag)
  )
  return (
    <div className={cn('flex w-[248px] shrink-0 flex-col border-r', ui.line)}>
      <div className={cn('flex items-center gap-2 border-b p-3', ui.line)}>
        <label
          className={cn(
            'flex h-8 min-w-0 flex-1 items-center gap-2 border px-2.5',
            radius.inner,
            ui.line,
            ui.fill,
            ui.xlight
          )}
        >
          <SearchIcon />
          <input
            value={s.query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search stacks"
            aria-label="Search stacks"
            className="min-w-0 flex-1 bg-transparent text-[12px] text-(--s-text) outline-none placeholder:text-(--s-muted)"
          />
        </label>
        <button
          type="button"
          aria-label="Filter by tags"
          aria-pressed={s.filters}
          onClick={onFilters}
          className={cn(
            'flex size-8 shrink-0 cursor-pointer items-center justify-center border',
            radius.inner,
            s.filters
              ? cn(ui.line, ui.fillTwo, 'text-(--s-text)')
              : cn('border-transparent', ui.xlight)
          )}
        >
          <FiltersIcon />
        </button>
      </div>
      {s.filters && (
        <div className={cn('flex gap-1.5 border-b p-3', ui.line)}>
          {['env:prod', 'env:staging'].map((tag) => (
            <button
              key={tag}
              type="button"
              aria-pressed={s.tag === tag}
              onClick={() => onTag(tag)}
              className="cursor-pointer"
            >
              <Chip tone={s.tag === tag ? 'info' : 'neutral'}>{tag}</Chip>
            </button>
          ))}
        </div>
      )}
      <ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto p-0">
        {shown.map((x) => {
          const active = x.id === s.stack
          return (
            <li key={x.id}>
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onOpen(x.id)}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between gap-3 border-b px-4 py-2.5 text-left',
                  ui.line,
                  active
                    ? cn(ui.fill, 'shadow-[inset_-2px_0_0_#747AF6]')
                    : 'hover:bg-(--s-fill)'
                )}
              >
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        'flex size-5 shrink-0 items-center justify-center border',
                        radius.chip,
                        ui.line,
                        ui.fillTwo
                      )}
                    >
                      <TypeIcon
                        type={x.type}
                        size={12}
                      />
                    </span>
                    <span
                      className={cn(
                        'truncate',
                        active ? 'font-semibold' : ui.light
                      )}
                    >
                      {x.id}
                    </span>
                  </span>
                  <span
                    className={cn(
                      'truncate text-[12px] [direction:rtl]',
                      ui.xlight
                    )}
                  >
                    <bdi dir="ltr">{x.repo}</bdi>
                  </span>
                </span>
                <StatusIcon status={status(x)} />
              </button>
            </li>
          )
        })}
        {shown.length === 0 && (
          <li className={cn('p-6 text-center text-[12px]', ui.xlight)}>
            No stacks match your query.
          </li>
        )}
      </ul>
    </div>
  )
}

/** Narrow windows: the sidebar becomes a stack picker. */
function StackPicker({
  stack,
  status,
  onPick,
}: {
  stack: Stack
  status: Status
  onPick: (id: string) => void
}) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-2.5 border-b px-3 py-2',
        ui.line
      )}
    >
      <TypeIcon type={stack.type} />
      <label className="relative flex min-w-0 flex-1 items-center">
        <span className="sr-only">Stack</span>
        <select
          value={stack.id}
          onChange={(e) => onPick(e.target.value)}
          className={cn(
            'h-8 w-full min-w-0 cursor-pointer appearance-none border bg-transparent pr-7 pl-2.5 text-[13px] font-semibold text-(--s-text) outline-none',
            radius.inner,
            ui.line
          )}
        >
          {stacks.map((x) => (
            <option
              key={x.id}
              value={x.id}
              className="bg-(--s-card)"
            >
              {x.id}
            </option>
          ))}
        </select>
        <DropdownArrowIcon
          size={10}
          className={cn('pointer-events-none absolute right-2.5', ui.xlight)}
        />
      </label>
      <StatusIcon status={status} />
    </div>
  )
}

/* ── Shared bits ─────────────────────────────────────────────────────── */

function Tabs<T extends string>({
  tabs,
  active,
  onTab,
}: {
  tabs: { id: T; label: string }[]
  active: T
  onTab: (id: T) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Keep the active tab in view without scrolling the page.
  useEffect(() => {
    const list = ref.current
    const el = list?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!list || !el) return
    const left = el.offsetLeft - list.offsetLeft
    if (
      left < list.scrollLeft ||
      left + el.offsetWidth > list.scrollLeft + list.clientWidth
    )
      list.scrollTo({ left: Math.max(0, left - 8), behavior: 'smooth' })
  }, [active])
  return (
    <div
      ref={ref}
      role="tablist"
      className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]"
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.id === active}
          data-demo={`tab-${t.id}`}
          onClick={() => onTab(t.id)}
          className={cn(
            'h-8 shrink-0 cursor-pointer px-2 text-[12px] whitespace-nowrap transition-colors',
            radius.inner,
            t.id === active
              ? cn(ui.fillTwo, 'font-semibold text-(--s-text)')
              : cn(ui.xlight, 'hover:text-(--s-text)')
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

function Toolbar({ children }: React.PropsWithChildren) {
  return (
    <div
      className={cn(
        'flex h-12 shrink-0 items-center gap-2 border-b px-3',
        ui.line
      )}
    >
      {children}
    </div>
  )
}

const quietButton = cn(
  'inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 border px-3 text-[12px] font-semibold whitespace-nowrap transition-colors',
  radius.inner,
  ui.line,
  'text-(--s-text) hover:bg-(--s-fill2)'
)

function StatusChip({ status, fixed }: { status: Status; fixed?: boolean }) {
  return (
    <Chip
      tone={statusTone[status]}
      className={cn(fixed && 'w-[128px] justify-center')}
    >
      {status === 'running' && <Spinner />}
      {statusLabel[status]}
    </Chip>
  )
}

function RunTile({ status, small }: { status: Status; small?: boolean }) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center border',
        small ? 'size-7' : 'size-9',
        radius.inner,
        ui.line,
        ui.fillTwo,
        status === 'pending_approval' ? 'text-(--s-warning)' : ui.light
      )}
    >
      <RunIcon
        status={status}
        size={small ? 14 : 18}
      />
    </span>
  )
}

/** Card with a two-column table (Output, Variables, Environment, Files). */
function PropTable({
  head,
  rows,
}: {
  head: [string, string]
  rows: [string, string, boolean?][]
}) {
  return (
    <div className={cn('overflow-hidden border', radius.card, ui.line)}>
      <div
        className={cn(
          'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b px-4 py-2 text-[12px] font-semibold',
          ui.line,
          ui.fillTwo,
          ui.light
        )}
      >
        <span>{head[0]}</span>
        <span>{head[1]}</span>
      </div>
      {rows.map(([k, v, secret]) => (
        <div
          key={k}
          className={cn(
            'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 border-b px-4 py-2.5 last:border-b-0',
            ui.line
          )}
        >
          <span className="font-console-mono truncate text-[11px]">{k}</span>
          <span
            className={cn(
              'font-console-mono truncate text-[11px]',
              secret ? ui.xlight : ui.light
            )}
          >
            {secret ? '••••••••••••' : v}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Title-over-value props (StackMetadata, run Repository, Job). */
function PropGrid({ items }: { items: [string, ReactNode][] }) {
  return (
    <div
      className={cn(
        'grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-x-6 gap-y-4 border p-4',
        radius.card,
        ui.line
      )}
    >
      {items.map(([title, value]) => (
        <div
          key={title}
          className="flex min-w-0 flex-col gap-1"
        >
          <span className={cn('text-[12px]', ui.xlight)}>{title}</span>
          <span className="min-w-0 truncate">{value}</span>
        </div>
      ))}
    </div>
  )
}

function Empty({ children }: React.PropsWithChildren) {
  return (
    <div
      className={cn(
        'flex flex-1 items-center justify-center p-8 text-center',
        ui.xlight
      )}
    >
      {children}
    </div>
  )
}

/** CommandLog: numbered, monospace, streams in while a step runs. */
function Log({ lines, live }: { lines: string[]; live?: boolean }) {
  const reduced = useReducedMotion()
  return (
    <div className="font-console-mono bg-(--s-well) py-2 text-[11px] leading-[1.75]">
      {lines.map((line, i) => (
        <motion.div
          key={`${i}-${line}`}
          initial={live && !reduced ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, delay: live ? i * 0.16 : 0 }}
          className="flex"
        >
          <span
            className={cn(
              'w-9 shrink-0 pr-3 text-right select-none',
              'text-(--s-faint)'
            )}
          >
            {i + 1}
          </span>
          <span
            className={cn(
              'min-w-0 pr-3 [overflow-wrap:anywhere] whitespace-pre-wrap',
              ui.light,
              /^\s*[~]/.test(line) && 'text-(--s-warning)',
              /^\s*\+/.test(line) && 'text-(--s-success)',
              /^Error|Exception/.test(line) && 'text-(--s-danger)',
              /^(Plan:|Apply complete|Resources:)/.test(line) &&
                'font-semibold text-(--s-text)'
            )}
          >
            {line || ' '}
          </span>
        </motion.div>
      ))}
    </div>
  )
}

/* ── Stack page ──────────────────────────────────────────────────────── */

function StackPage({
  s,
  stack,
  runs,
  narrow,
  onTab,
  onRun,
  onMenu,
  onTrigger,
}: {
  s: DemoState
  stack: Stack
  runs: Run[]
  narrow: boolean
  onTab: (tab: StackTab) => void
  onRun: (id: string) => void
  onMenu: (menu: 'run' | 'more') => void
  onTrigger: () => void
}) {
  const iac = stack.type !== 'ansible'
  const tabs = stackTabs.filter((t) => !t.iac || iac)
  const tab = tabs.some((t) => t.id === s.tab) ? s.tab : 'runs'
  return (
    <>
      <Toolbar>
        <Tabs
          tabs={tabs}
          active={tab}
          onTab={onTab}
        />
        <div className="relative flex shrink-0 items-center gap-2">
          <span className="flex items-center">
            <button
              type="button"
              onClick={onTrigger}
              className={cn(quietButton, 'rounded-r-none border-r-0')}
            >
              <ReloadIcon size={12} />
              {!narrow && 'Resync'}
              {narrow && <span className="sr-only">Resync</span>}
            </button>
            <button
              type="button"
              aria-label="Run options"
              aria-expanded={s.menu === 'run'}
              onClick={() => onMenu('run')}
              className={cn(quietButton, 'rounded-l-none px-2')}
            >
              <DropdownArrowIcon size={10} />
            </button>
          </span>
          <button
            type="button"
            aria-label="More"
            aria-expanded={s.menu === 'more'}
            onClick={() => onMenu('more')}
            className={cn(quietButton, 'px-2')}
          >
            <MoreIcon size={14} />
          </button>
          {s.menu && (
            <Menu
              items={
                s.menu === 'run'
                  ? [
                      [
                        'Create a custom stack run',
                        'Start a stack run with custom parameters',
                      ],
                      [
                        'Trigger a stack run',
                        'Start a new stack run from the newest SHA in the history',
                      ],
                    ]
                  : [
                      ['Manage permissions'],
                      ['Detach stack', undefined, true],
                      ['Delete stack', undefined, true],
                    ]
              }
              onPick={(i) =>
                s.menu === 'run' && i === 1 ? onTrigger() : onMenu(s.menu!)
              }
            />
          )}
        </div>
      </Toolbar>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-3 sm:p-4">
        {tab === 'runs' && (
          <RunsTable
            runs={runs}
            narrow={narrow}
            onRun={onRun}
          />
        )}
        {tab === 'prs' && <PrList stack={stack} />}
        {tab === 'state' && <StateGraph stack={stack} />}
        {tab === 'output' &&
          (stack.outputs ? (
            <PropTable
              head={['Name', 'Value']}
              rows={stack.outputs}
            />
          ) : (
            <Empty>No outputs found.</Empty>
          ))}
        {tab === 'variables' && (
          <PropTable
            head={['Name', 'Value']}
            rows={stack.variables}
          />
        )}
        {tab === 'environment' && (
          <PropTable
            head={['Name', 'Value']}
            rows={stack.env}
          />
        )}
        {tab === 'files' && (
          <PropTable
            head={['Path', 'Content']}
            rows={[['~/.aws/config', '', true]]}
          />
        )}
        {tab === 'job' && (
          <PropGrid
            items={[
              ['Namespace', 'plrl-stacks'],
              ['Service account', `${stack.id}-runner`],
              ['Labels', 'team: platform'],
            ]}
          />
        )}
        {tab === 'configuration' && <Configuration stack={stack} />}
      </div>
    </>
  )
}

function Menu({
  items,
  onPick,
}: {
  items: [string, string?, boolean?][]
  onPick: (i: number) => void
}) {
  return (
    <motion.ul
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'absolute top-10 right-0 z-10 m-0 flex w-[260px] list-none flex-col border p-1 shadow-(--s-glow)',
        radius.card,
        ui.card
      )}
    >
      {items.map(([label, description, destructive], i) => (
        <li key={label}>
          <button
            type="button"
            onClick={() => onPick(i)}
            className={cn(
              'flex w-full cursor-pointer flex-col gap-0.5 px-3 py-2 text-left hover:bg-(--s-fill2)',
              radius.inner
            )}
          >
            <span
              className={cn(
                'text-[13px]',
                destructive ? 'text-(--s-danger)' : 'text-(--s-text)'
              )}
            >
              {label}
            </span>
            {description && (
              <span className={cn('text-[12px]', ui.xlight)}>
                {description}
              </span>
            )}
          </button>
        </li>
      ))}
    </motion.ul>
  )
}

/** StackRunsTable: run icon, message over commit, age, status, caret. */
function RunsTable({
  runs,
  narrow,
  onRun,
}: {
  runs: Run[]
  narrow: boolean
  onRun: (id: string) => void
}) {
  return (
    <ul
      className={cn(
        'm-0 list-none overflow-hidden border p-0',
        radius.card,
        ui.line
      )}
    >
      {runs.map((run) => (
        <motion.li
          key={run.id}
          initial={run.id === LIVE_ID ? { opacity: 0, y: -8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className={cn('border-b last:border-b-0', ui.line)}
        >
          <button
            type="button"
            data-demo={run.id === LIVE_ID ? 'run-new' : undefined}
            onClick={() => onRun(run.id)}
            className={cn(
              'flex w-full cursor-pointer items-center gap-3 px-3 py-3 text-left hover:bg-(--s-fill) sm:px-4',
              run.id === LIVE_ID && run.status !== 'successful' && ui.fill
            )}
          >
            {!narrow && <RunTile status={run.status} />}
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate font-semibold">{run.message}</span>
              <span
                className={cn(
                  'flex min-w-0 items-center gap-1.5 text-[12px]',
                  ui.xlight
                )}
              >
                <GitCommitIcon />
                <span className="font-console-mono truncate text-[11px]">
                  {run.sha}
                </span>
                {narrow && <span className="truncate">{run.when}</span>}
              </span>
            </span>
            {!narrow && (
              <span
                className={cn(
                  'w-16 shrink-0 text-right text-[12px]',
                  ui.xlight
                )}
              >
                {run.when}
              </span>
            )}
            <StatusChip
              status={run.status}
              fixed={!narrow}
            />
            {!narrow && <CaretRight className={ui.xlight} />}
          </button>
        </motion.li>
      ))}
    </ul>
  )
}

function PrList({ stack }: { stack: Stack }) {
  return (
    <ul
      className={cn(
        'm-0 list-none overflow-hidden border p-0',
        radius.card,
        ui.line
      )}
    >
      {stack.prs.map((pr) => (
        <li
          key={pr.title}
          className={cn(
            'flex items-center gap-3 border-b px-4 py-3 last:border-b-0',
            ui.line
          )}
        >
          <DropdownArrowIcon
            size={10}
            className={cn('-rotate-90', ui.xlight)}
          />
          <PrOpenIcon
            size={14}
            className={cn('shrink-0', ui.light)}
          />
          <span className="min-w-0 flex-1 truncate">{pr.title}</span>
          <Chip
            tone={
              pr.status === 'Open'
                ? 'info'
                : pr.status === 'Merged'
                  ? 'success'
                  : 'neutral'
            }
          >
            {pr.status}
          </Chip>
        </li>
      ))}
    </ul>
  )
}

/** StackStateGraph, drawn as plain resource nodes. */
function StateGraph({ stack }: { stack: Stack }) {
  if (!stack.resources) return <Empty>No state found.</Empty>
  return (
    <div
      className={cn(
        'grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3 border p-4',
        radius.card,
        ui.line,
        ui.fill
      )}
    >
      {stack.resources.map(([name, type]) => (
        <div
          key={name}
          className={cn(
            'flex min-w-0 flex-col gap-1 border px-3 py-2.5',
            radius.inner,
            ui.line,
            'bg-(--s-card)'
          )}
        >
          <span className="font-console-mono truncate text-[11px]">{name}</span>
          <span className={cn('truncate text-[12px]', ui.xlight)}>{type}</span>
        </div>
      ))}
    </div>
  )
}

function Configuration({ stack }: { stack: Stack }) {
  return (
    <div className="flex flex-col gap-4">
      <PropGrid
        items={[
          [
            'Status',
            <StatusChip
              key="s"
              status={stack.status}
            />,
          ],
          [
            'Type',
            <span
              key="t"
              className="flex items-center gap-1.5"
            >
              <TypeIcon type={stack.type} />
              {typeLabel[stack.type]}
            </span>,
          ],
          ['Approval', <Chip key="a">Required</Chip>],
          ['Cluster', stack.cluster],
        ]}
      />
      <PropGrid
        items={[
          ['Repository', stack.repo],
          ['Ref', stack.ref],
          [
            'Folder',
            <span
              key="f"
              className="font-console-mono text-[11px]"
            >
              {stack.folder}
            </span>,
          ],
        ]}
      />
    </div>
  )
}

/* ── Run page (run/Route.tsx, Header.tsx, Sidecar.tsx) ───────────────── */

function RunPage({
  s,
  run,
  stack,
  sidecar,
  narrow,
  onBack,
  onTab,
  onApprove,
  onCancel,
  onRestart,
  onFold,
}: {
  s: DemoState
  run: Run
  stack: Stack
  sidecar: boolean
  narrow: boolean
  onBack: () => void
  onTab: (tab: RunTab) => void
  onApprove: () => void
  onCancel: () => void
  onRestart: () => void
  onFold: (key: string, open: boolean) => void
}) {
  // Narrow windows keep the tabs that tell the story.
  const tabs = runTabsFor(run).filter(
    (t) => !narrow || !['repository', 'job', 'cost'].includes(t.id)
  )
  const tab = tabs.some((t) => t.id === s.runTab) ? s.runTab : 'progress'
  const live = run.id === LIVE_ID
  const done = terminal(run.status)
  return (
    <>
      <Toolbar>
        <button
          type="button"
          aria-label="Back to runs"
          onClick={onBack}
          className={cn(quietButton, 'px-2')}
        >
          <ArrowLeftIcon size={14} />
        </button>
        <Tabs
          tabs={tabs}
          active={tab}
          onTab={onTab}
        />
        {live && (
          <span className="flex shrink-0 items-center gap-2">
            {done ? (
              <button
                type="button"
                onClick={onRestart}
                className={quietButton}
              >
                <ReloadIcon size={12} />
                {narrow ? 'Restart' : 'Restart Run'}
              </button>
            ) : (
              !narrow && (
                <button
                  type="button"
                  onClick={onCancel}
                  className={quietButton}
                >
                  Cancel
                </button>
              )
            )}
            {(run.status === 'pending_approval' || run.approved) && !done && (
              <button
                type="button"
                data-demo="approve"
                disabled={run.approved}
                onClick={onApprove}
                className={cn(
                  'inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 px-3 text-[12px] font-semibold whitespace-nowrap transition-colors',
                  radius.inner,
                  run.approved ? cn('cursor-default', doneButton) : actionButton
                )}
              >
                {run.approved && <Check />}
                {run.approved ? 'Approved' : 'Approve'}
              </button>
            )}
          </span>
        )}
      </Toolbar>
      <div className="flex min-h-0 flex-1 gap-4 p-3 sm:p-4">
        <div className="flex min-w-0 flex-1 flex-col">
          <div
            className={cn(
              'mb-3 flex shrink-0 items-start gap-3 border-b pb-3',
              ui.line
            )}
          >
            <RunTile
              status={run.status}
              small={narrow}
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate text-[14px] font-semibold">
                  {run.message}
                </span>
                {!sidecar && <StatusChip status={run.status} />}
              </span>
              <span className={cn('truncate text-[12px]', ui.light)}>
                {stack.repo}
              </span>
              <span
                className={cn(
                  'mt-0.5 flex items-center gap-1.5 text-[12px]',
                  ui.xlight
                )}
              >
                <GitCommitIcon />
                <span className="font-console-mono text-[11px]">{run.sha}</span>
              </span>
            </span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {tab === 'progress' && (
              <Progress
                run={run}
                open={s.open}
                onFold={onFold}
              />
            )}
            {tab === 'plan' && run.plan && (
              <div
                className={cn('overflow-hidden border', radius.card, ui.line)}
              >
                <Log lines={run.plan} />
              </div>
            )}
            {tab === 'repository' && (
              <PropGrid
                items={[
                  ['Repository', stack.repo],
                  ['Ref', run.sha],
                  [
                    'Folder',
                    <span
                      key="f"
                      className="font-console-mono text-[11px]"
                    >
                      {stack.folder}
                    </span>,
                  ],
                ]}
              />
            )}
            {tab === 'state' && <StateGraph stack={stack} />}
            {tab === 'output' &&
              (stack.outputs ? (
                <PropTable
                  head={['Name', 'Value']}
                  rows={
                    live
                      ? stack.outputs.map(([k, v, secret]) =>
                          k === 'node_group_version'
                            ? [k, '1.31', secret]
                            : [k, v, secret]
                        )
                      : stack.outputs
                  }
                />
              ) : (
                <Empty>No outputs found.</Empty>
              ))}
            {tab === 'job' && (
              <PropGrid
                items={[
                  ['Name', `stack-${run.id}`],
                  ['Namespace', 'plrl-stacks'],
                  ['Status', done ? 'Complete' : 'Active'],
                ]}
              />
            )}
            {tab === 'cost' && <Empty>No cost data for this run.</Empty>}
          </div>
        </div>
        {sidecar && (
          <Sidecar
            run={run}
            stack={stack}
          />
        )}
      </div>
    </>
  )
}

/** Progress: one row per step, the current one open with its logs. */
function Progress({
  run,
  open,
  onFold,
}: {
  run: Run
  open: Record<string, boolean>
  onFold: (key: string, open: boolean) => void
}) {
  let current = 0
  run.steps.forEach((step, i) => {
    if (step.status !== 'pending') current = i
  })
  return (
    <div className={cn('overflow-hidden border', radius.card, ui.line)}>
      {run.steps.map((step, i) => {
        const key = `${run.id}-${i}`
        const has = step.logs.length > 0 && step.status !== 'pending'
        const show = has && (open[key] ?? i === current)
        return (
          <div key={step.cmd}>
            <button
              type="button"
              aria-expanded={show}
              disabled={!has}
              onClick={() => onFold(key, !show)}
              className={cn(
                'font-console-mono flex w-full items-center gap-2 border-b px-3 py-2 text-left text-[11px] sm:px-4',
                ui.line,
                ui.fillTwo,
                has ? 'cursor-pointer hover:bg-(--s-fill)' : 'cursor-default'
              )}
            >
              <CaretRight
                size={10}
                className={cn(
                  'transition-transform',
                  show && 'rotate-90',
                  ui.xlight
                )}
              />
              <span className="min-w-0 flex-1 truncate">{step.cmd}</span>
              <span className="flex w-3.5 shrink-0 justify-center">
                {step.status === 'successful' ? (
                  <Check />
                ) : step.status === 'running' ? (
                  <Spinner />
                ) : step.status === 'failed' ? (
                  <span
                    aria-label="Failed"
                    className="font-bold text-(--s-danger)"
                  >
                    ×
                  </span>
                ) : (
                  <span className="size-1.5 rounded-full bg-(--s-line-strong)" />
                )}
              </span>
            </button>
            {show && (
              <div className={cn('border-b last:border-b-0', ui.line)}>
                <Log
                  key={step.status}
                  lines={
                    step.status === 'running'
                      ? step.logs.slice(0, step.cmd.includes('apply') ? 2 : 99)
                      : step.logs
                  }
                  live={step.status === 'running'}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function Sidecar({ run, stack }: { run: Run; stack: Stack }) {
  const items: [string, ReactNode][] = [
    [
      'Run status',
      <StatusChip
        key="s"
        status={run.status}
      />,
    ],
    [
      'Approval',
      <Chip key="a">{run.approval ? 'Required' : 'Not required'}</Chip>,
    ],
    ...(run.approved && run.id === LIVE_ID
      ? ([['Approved at', 'Today 9:42 AM']] as [string, ReactNode][])
      : []),
    [
      'Cluster',
      <span
        key="c"
        className="flex min-w-0 items-center gap-1.5"
      >
        <KubernetesAltIcon
          size={14}
          className="shrink-0 text-(--s-info)"
        />
        <span className="truncate">{stack.cluster}</span>
      </span>,
    ],
    ['Created at', run.id === LIVE_ID ? 'Today 9:38 AM' : run.when],
  ]
  return (
    <div
      className={cn(
        'flex w-[200px] shrink-0 flex-col gap-4 self-start border p-4',
        radius.card,
        ui.line
      )}
    >
      {items.map(([heading, value]) => (
        <div
          key={heading}
          className="flex min-w-0 flex-col gap-1.5"
        >
          <span
            className={cn(
              'text-[11px] font-semibold tracking-wide uppercase',
              ui.xlight
            )}
          >
            {heading}
          </span>
          <span className="flex min-w-0">{value}</span>
        </div>
      ))}
    </div>
  )
}
