'use client'

import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef } from 'react'

import { shotThemes } from './shotKit'

/*
 * Abstract fleet visual: one control plane, drawn as a wireframe window, with
 * curved lines fanning out to clusters in every cloud, datacenter and edge
 * site. Small packets travel up the lines (agents pull their own state).
 * Lines draw in once on scroll; reduced motion shows the finished picture.
 */

const VIEW = { w: 600, h: 480 }
const TOP_Y = 150 // where the lines leave the window
const END_Y = 350 // where they land on a cluster
const TAIL_Y = 420 // lines run on past the cluster, fading toward the logos

const groups = [
  { label: 'AWS', logo: '/images/clouds/aws-icon-dark.png', from: 40, to: 132 },
  {
    label: 'Google Cloud',
    logo: '/images/clouds/gcp-icon.png',
    from: 160,
    to: 252,
  },
  { label: 'Azure', logo: '/images/clouds/azure-icon.png', from: 280, to: 372 },
  { label: 'Datacenter', logo: 'datacenter', from: 400, to: 470 },
  { label: 'Edge', logo: 'edge', from: 498, to: 560 },
]

// Four clusters per group, evenly spaced across the group's span.
const ends = groups.flatMap((group, g) =>
  [0, 1, 2, 3].map((i) => ({
    x: group.from + ((group.to - group.from) / 3) * i,
    group: g,
  }))
)

const accents = ['#747AF6', '#66C7FF', '#99F5D5']

function curve(i: number, endX: number) {
  // Lines leave the window bottom close together and spread as they fall.
  const startX = 300 + (i - (ends.length - 1) / 2) * 5
  return `M${startX} ${TOP_Y} C ${startX} ${TOP_Y + 120}, ${endX} ${END_Y - 130}, ${endX} ${END_Y}`
}

export function FleetFanout() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.3 })
  // Entrances play once; the looping packets run only while on screen.
  const onScreen = useInView(ref, { amount: 0 })
  const reduced = useReducedMotion()
  const show = inView || !!reduced

  return (
    <div
      ref={ref}
      style={shotThemes.dark as React.CSSProperties}
      className="overflow-hidden rounded-[16px] bg-(--s-stage) bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:16px_16px] px-[clamp(12px,3vw,32px)] py-[clamp(16px,3vw,32px)]"
    >
      <svg
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        className="block h-auto w-full"
        role="img"
        aria-label="One Plural control plane connected to clusters in AWS, Google Cloud, Azure, datacenters and edge sites."
      >
        <defs>
          <linearGradient
            id="fanout-line"
            x1="0"
            y1={TOP_Y}
            x2="0"
            y2={END_Y}
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0"
              stopColor="#747AF6"
              stopOpacity="0.15"
            />
            <stop
              offset="0.3"
              stopColor="#747AF6"
              stopOpacity="0.8"
            />
            <stop
              offset="1"
              stopColor="#EBEFF0"
              stopOpacity="0.25"
            />
          </linearGradient>
          <linearGradient
            id="fanout-tail"
            x1="0"
            y1={END_Y}
            x2="0"
            y2={TAIL_Y}
            gradientUnits="userSpaceOnUse"
          >
            <stop
              offset="0"
              stopColor="#EBEFF0"
              stopOpacity="0.3"
            />
            <stop
              offset="1"
              stopColor="#EBEFF0"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>

        {/* Control plane: a wireframe window, no real UI. */}
        <g
          fill="none"
          stroke="rgba(255,255,255,0.35)"
        >
          <rect
            x={150}
            y={24}
            width={300}
            height={TOP_Y - 24}
            rx={6}
          />
          <line
            x1={150}
            y1={50}
            x2={450}
            y2={50}
          />
          <rect
            x={380}
            y={32}
            width={58}
            height={11}
            rx={2}
          />
          <rect
            x={170}
            y={66}
            width={260}
            height={66}
            rx={3}
            strokeDasharray="2 3"
            stroke="rgba(255,255,255,0.22)"
          />
        </g>
        <text
          x={162}
          y={41}
          fontSize={10}
          fill="#C5C9D2"
          className="font-console-mono"
        >
          Plural control plane
        </text>
        {[78, 92, 106, 120].map((y, i) => (
          <rect
            key={y}
            x={184}
            y={y}
            width={[96, 210, 160, 120][i]}
            height={4}
            rx={2}
            fill="rgba(255,255,255,0.14)"
          />
        ))}

        {/* The fan-out. */}
        {ends.map((end, i) => {
          const d = curve(i, end.x)
          return (
            <g key={i}>
              <motion.path
                d={d}
                fill="none"
                stroke="url(#fanout-line)"
                strokeWidth={1}
                initial={false}
                animate={{ pathLength: show ? 1 : 0, opacity: show ? 1 : 0 }}
                transition={{
                  duration: reduced ? 0 : 1.1,
                  delay: reduced ? 0 : 0.02 * i,
                  ease: [0.4, 0, 0.2, 1],
                }}
              />
              {/* Packets travel up a few lines: each agent pulls its state. */}
              {show && onScreen && !reduced && i % 3 === 0 && (
                <circle
                  r={2}
                  fill={accents[end.group % accents.length]}
                >
                  <animateMotion
                    dur={`${6 + (i % 4) * 1.2}s`}
                    begin={`${1.5 + (i % 5) * 1.1}s`}
                    repeatCount="indefinite"
                    keyPoints="1;0"
                    keyTimes="0;1"
                    calcMode="linear"
                    path={d}
                  />
                </circle>
              )}
              <motion.g
                initial={false}
                animate={{ opacity: show ? 1 : 0 }}
                transition={{ delay: reduced ? 0 : 0.9 + 0.02 * i }}
              >
                <line
                  x1={end.x}
                  y1={END_Y}
                  x2={end.x}
                  y2={TAIL_Y}
                  stroke="url(#fanout-tail)"
                />
                {i % 4 === 1 ? (
                  <rect
                    x={end.x - 3.5}
                    y={END_Y - 3.5}
                    width={7}
                    height={7}
                    rx={1.5}
                    fill={accents[end.group % accents.length]}
                  />
                ) : (
                  <circle
                    cx={end.x}
                    cy={END_Y}
                    r={3.5}
                    fill="#EBEFF0"
                  />
                )}
              </motion.g>
            </g>
          )
        })}

        {/* Where the clusters run: logo, then the place, under each group. */}
        {groups.map((group) => {
          const mid = (group.from + group.to) / 2
          // The label width is estimated (about 6.4 units per character).
          const logo = 18
          const gap = 6
          const width = logo + gap + group.label.length * 6.4
          const left = mid - width / 2
          const y = TAIL_Y + 14
          return (
            <g key={group.label}>
              <CloudLogo
                logo={group.logo}
                x={left}
                y={y}
                size={logo}
              />
              <text
                x={left + logo + gap}
                y={y + 13}
                fontSize={12}
                fill="#A1A5B0"
                className="font-console"
              >
                {group.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/** Cloud logos are images; datacenter and edge get simple line icons. */
function CloudLogo({
  logo,
  x,
  y,
  size,
}: {
  logo: string
  x: number
  y: number
  size: number
}) {
  const stroke = {
    fill: 'none',
    stroke: '#A1A5B0',
    strokeWidth: 1.3,
    strokeLinecap: 'round' as const,
  }
  if (logo === 'datacenter')
    // A server rack: three stacked units with status lights.
    return (
      <g transform={`translate(${x} ${y}) scale(${size / 18})`}>
        {[2, 7, 12].map((top) => (
          <g key={top}>
            <rect
              x={2}
              y={top}
              width={14}
              height={4.5}
              rx={1}
              {...stroke}
            />
            <circle
              cx={5}
              cy={top + 2.25}
              r={0.8}
              fill="#A1A5B0"
            />
          </g>
        ))}
      </g>
    )
  if (logo === 'edge')
    // A small site broadcasting: a node with signal arcs.
    return (
      <g transform={`translate(${x} ${y}) scale(${size / 18})`}>
        <circle
          cx={9}
          cy={9}
          r={2}
          fill="#A1A5B0"
        />
        <path
          d="M5.5 5.5a5 5 0 0 0 0 7 M12.5 5.5a5 5 0 0 1 0 7 M3 3a8.5 8.5 0 0 0 0 12 M15 3a8.5 8.5 0 0 1 0 12"
          {...stroke}
        />
      </g>
    )
  return (
    <image
      href={logo}
      x={x}
      y={y}
      width={size}
      height={size}
      preserveAspectRatio="xMidYMid meet"
    />
  )
}
