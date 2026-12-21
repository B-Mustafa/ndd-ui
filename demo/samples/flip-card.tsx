"use client"

import { FlipCard } from "../../registry/ui/flip-card"

export default function Example() {
  return (
    <FlipCard
      style={{
        position: "relative",
        isolation: "isolate",
        alignItems: "stretch",
        justifyContent: "stretch",
        width: "min(100%, 313px)",
        containerType: "inline-size",
        gap: 0,
      }}
      front={
        <span
          style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            borderRadius: "inherit",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "#ff7028",
            padding: "7%",
            color: "#181511",
            textShadow: "none",
          }}
        >
          <span
            style={{
              display: "flex",
              justifyContent: "space-between",
              font: "600 3.7cqw/1.2 system-ui",
              letterSpacing: ".04em",
            }}
          >
            <span>STUDIO PASS</span>
            <span>0128</span>
          </span>
          <svg
            viewBox="0 0 170 130"
            aria-hidden="true"
            style={{ position: "absolute", width: "67%", right: "-6%", top: "20%" }}
          >
            {Array.from({ length: 18 }, (_, i) => (
              <ellipse
                key={i}
                stroke="currentColor"
                fill="none"
                strokeWidth="1.5"
                cx={54 + i * 3.4}
                cy="65"
                rx="22"
                ry="62"
                transform={"rotate(" + (32 + i * 4) + " " + (54 + i * 3.4) + " 65)"}
              />
            ))}
          </svg>
          <b style={{ fontSize: "13cqw", lineHeight: 1, letterSpacing: "-.08em" }}>Forma</b>
        </span>
      }
      back={
        <span
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            display: "flex",
            padding: "7%",
            flexDirection: "column",
            justifyContent: "space-between",
            background: "radial-gradient(ellipse at top left,#38291f,#201d1b 70%)",
            color: "#ff8a4b",
            boxShadow: "inset 0 0 0 1px #f6c29830",
          }}
        >
          <span
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              font: "600 3.7cqw/1.2 system-ui",
              letterSpacing: ".04em",
            }}
          >
            <span>STUDIO ACCESS</span>
            <span>0128</span>
          </span>
          <span
            aria-hidden="true"
            style={{
              height: "15cqw",
              background:
                "repeating-linear-gradient(90deg,currentColor 0 2px,transparent 2px 4px,currentColor 4px 5px,transparent 5px 9px,currentColor 9px 14px,transparent 14px 16px,currentColor 16px 17px,transparent 17px 20px,currentColor 20px 23px,transparent 23px 26px)",
            }}
          />
          <span
            style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}
          >
            <b style={{ fontSize: "9cqw", letterSpacing: "-.07em", lineHeight: 1 }}>Forma</b>
            <span style={{ fontSize: "4cqw" }}>Member 0128</span>
          </span>
        </span>
      }
    />
  )
}
