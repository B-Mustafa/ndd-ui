"use client"

import { memo, useId, useState } from "react"
import { CompareSlider } from "../../registry/ui/compare-slider"

function Scene({ original = false } = {}) {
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
        <radialGradient id={id + "-light"}>
          <stop offset="0%" stopColor="#ffefaf" stopOpacity=".68" />
          <stop offset="100%" stopColor="#ffcb84" stopOpacity="0" />
        </radialGradient>
        <path
          id={id + "-pines"}
          d="M0 0 3-8 2-8 5-16 4-16 7-26 10-16 9-16 12-8 11-8 14 0 17-13 16-13 20-21 18-21 22-36 26-21 24-21 28-13 27-13 31 0 34-7 33-7 36-17 39-7 38-7 40 0 44-11 43-11 47-28 51-11 50-11 55 0V7H0Z"
        />
      </defs>
      <rect width="800" height="500" fill={"url(#" + id + ")"} />
      <circle cx="420" cy="230" r="238" fill={"url(#" + id + "-light)"} />
      <circle cx="420" cy="224" r="94" fill={original ? "#fffbe8" : "#fff3c2"} />
      <path
        d="M0 240 86 201 90 205 119 197 168 224 215 213 236 217 283 184 330 218 344 211 390 239 450 220 476 225 560 190 615 214 720 162 742 172 778 196 800 180V340H0Z"
        fill={colors[4]}
        opacity=".45"
      />
      <path
        d="M0 210 116 239 186 218 202 220 236 203 322 263 394 237 475 291 534 269 544 271 606 220 626 222 656 204 720 226 800 184V500H0Z"
        fill={colors[4]}
      />
      <path
        d="M0 190 81 232 94 232 143 260 201 248 251 279 272 276 338 301 408 335 481 291 497 293 541 268 584 292 681 255 707 257 746 229 800 225V500H0Z"
        fill={colors[5]}
      />
      <path
        d="M0 286 102 299 198 345 300 328 428 365 471 349 535 331 663 286 724 299 800 254V500H0Z"
        fill={colors[6]}
      />
      <g fill={colors[7]}>
        <path d="M0 303Q390 521 800 310V500H0Z" />
        {Array.from({ length: 19 }, (_, i) => {
          const x = i * 44
          const y = 304 + 0.545 * x - 0.00067 * x * x
          const angle = 28 - i * 3
          return (
            <use
              key={i}
              href={"#" + id + "-pines"}
              transform={`translate(${x} ${y}) rotate(${angle}) scale(1 ${1 + Math.sin(i * 9) * 0.35})`}
            />
          )
        })}
      </g>
      <path
        d="M224 139q9 -1 16 7 5 -10 16 -11m-58 24q6 -1 10 4 4 -6 10 -7m41 -39q6 -1 10 4 4 -6 10 -7"
        fill="none"
        stroke="#201922"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}
const Landscape = memo(Scene)

function Dusk({ original = false, visible = 50 } = {}) {
  return (
    <>
      <Landscape original={original} />
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "6%",
          [original ? "left" : "right"]: 0,
          containerType: "inline-size",
          width: visible + "%",
          overflow: "hidden",
        }}
      >
        <span
          className="ndd-dusk-label"
          style={{
            display: "block",
            padding: "0 18px",
            color: "white",
            textAlign: original ? "left" : "right",
            font: "550 11px/1.4 system-ui",
            letterSpacing: ".13em",
            textShadow: "0 1px 3px #0006",
          }}
        >
          {original ? "BEFORE" : "AFTER"}
        </span>
      </span>
    </>
  )
}

export default function Example() {
  const [position, move] = useState(44)
  return (
    <CompareSlider
      label="Compare the muted mountain landscape with its sunset color grade"
      before={
        <>
          <style>{`@container (width < 104px) {.ndd-dusk-label{visibility:hidden}}`}</style>
          <Dusk original visible={position} />
        </>
      }
      after={<Dusk visible={100 - position} />}
      onPositionChange={move}
      initialPosition={44}
      style={{ maxWidth: 700 }}
    />
  )
}
