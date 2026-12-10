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

const VIEW = { w: 600, h: 430 }
const TOP_Y = 150 // where the lines leave the window
const END_Y = 350 // where they land on a cluster

const groups = [
  { label: 'AWS', logo: 'eks', from: 40, to: 132 },
  { label: 'Google Cloud', logo: 'gke', from: 160, to: 252 },
  { label: 'Azure', logo: 'aks', from: 280, to: 372 },
  { label: 'Datacenter', logo: 'k8s', from: 400, to: 470 },
  { label: 'Edge', logo: 'k3s', from: 498, to: 560 },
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
              stopOpacity="0.9"
            />
            <stop
              offset="1"
              stopColor="#EBEFF0"
              stopOpacity="0.25"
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
              {show && !reduced && i % 3 === 0 && (
                <circle
                  r={2}
                  fill={accents[end.group % accents.length]}
                >
                  <animateMotion
                    dur={`${2.4 + (i % 4) * 0.5}s`}
                    begin={`${1.2 + (i % 5) * 0.4}s`}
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

        {/* Where the clusters run: the distro each one uses, then the place. */}
        {groups.map((group) => {
          const mid = (group.from + group.to) / 2
          // Logo then label, centered together under the group. The label
          // width is estimated (about 6.4 units per character at 12px).
          const logo = 14
          const gap = 5
          const width = logo + gap + group.label.length * 6.4
          const left = mid - width / 2
          return (
            <g key={group.label}>
              <line
                x1={group.from}
                y1={END_Y + 20}
                x2={group.to}
                y2={END_Y + 20}
                stroke="rgba(255,255,255,0.22)"
              />
              <image
                href={`/images/distros/${group.logo}.svg`}
                x={left}
                y={END_Y + 32}
                width={logo}
                height={logo}
              />
              <text
                x={left + logo + gap}
                y={END_Y + 44}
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
