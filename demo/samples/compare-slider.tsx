"use client"

import { useId } from "react"
import { CompareSlider } from "../../registry/ui/compare-slider"

function Dusk({ original = false }: { original?: boolean }) {
  const id = useId()
  const colors = original
    ? ["#293238", "#697680", "#ecdfc3", "#c0b8ab", "#737b81", "#485866", "#263742", "#16252a"]
    : ["#160d3a", "#a53d58", "#ffa951", "#ffda82", "#d8613c", "#94324a", "#48173b", "#1d0d28"]
  return (
    <svg
      viewBox="0 0 800 500"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {colors.slice(0, 4).map((color, i) => (
            <stop key={color} offset={i / 3} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill={"url(#" + id + ")"} />
      <circle cx="420" cy="234" r="103" fill="#fff3c2" />
      <path
        d="M0 210 116 239 236 203 322 263 394 237 475 291 540 269 648 205 800 195V500H0Z"
        fill={colors[4]}
      />
      <path
        d="M0 190 143 260 201 248 271 265 338 301 408 335 541 268 584 292 746 229 800 225V500H0Z"
        fill={colors[5]}
      />
      <path
        d="M0 286 102 299 198 345 300 328 428 365 471 349 535 331 663 286 724 299 800 254V500H0Z"
        fill={colors[6]}
      />
      <path
        d="M0 316 127 346 257 414 381 439 452 427 539 412 649 368 706 366 800 323V500H0Z"
        fill={colors[7]}
      />
      <path
        d="M224 139q9 -1 16 7 5 -10 16 -11m-58 24q6 -1 10 4 4 -6 10 -7m41 -39q6 -1 10 4 4 -6 10 -7"
        fill="none"
        stroke="#201922"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text
        x={original ? 34 : 766}
        y="56"
        fill="white"
        textAnchor={original ? "start" : "end"}
        fontFamily="system-ui, sans-serif"
        fontSize="20"
        letterSpacing="3"
      >
        {original ? "BEFORE" : "AFTER"}
      </text>
    </svg>
  )
}

export default function Example() {
  return (
    <CompareSlider
      label="Compare the muted mountain landscape with its sunset color grade"
      before={<Dusk original />}
      after={<Dusk />}
      initialPosition={44}
      style={{ maxWidth: 700 }}
    />
  )
}
