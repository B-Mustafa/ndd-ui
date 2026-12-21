"use client"

import { SectionMenu } from "../../registry/ui/section-menu"

export default function Example() {
  return (
    <div
      style={{
        position: "relative",
        isolation: "isolate",
        width: "100%",
        maxWidth: 560,
        height: 262,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        color: "#f7faff",
      }}
    >
      <style>{`
        .ndd-sky > button { display:flex; width:100%; justify-content:space-between; border:1px solid #c2dafe47!important; background:#0a1428ac!important; font-weight:500!important; }
        .ndd-sky > div { max-width:100%; }
        @media (prefers-reduced-motion:no-preference){
          .ndd-sky > button svg {transition:transform 240ms ease-in-out}
          .ndd-sky > div:not([hidden]) {animation:ndd-menu-reveal 280ms cubic-bezier(.2,.7,.2,1)}
          @keyframes ndd-menu-reveal {from {opacity:0;transform:translateY(-5px)}}
        }
      `}</style>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "-4% 0 0",
          zIndex: -1,
          overflow: "hidden",
          maskImage: "radial-gradient(ellipse at center,black 45%,transparent 72%)",
        }}
      >
        {Array.from({ length: 62 }, (_, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              left: ((i * 73) % 101) + "%",
              top: ((i * i * 9 + 7 * i) % 89) + "%",
              height: i % 4 === 0 ? 2 : 1,
              aspectRatio: "1",
              borderRadius: "50%",
              background: i % 3 === 0 ? "#fff" : "#ffffff80",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            top: "47%",
            left: "-33%",
            width: "166%",
            aspectRatio: "1",
            borderRadius: "50%",
            background: "linear-gradient(#11294f 0%,#050a17 9%,#040612 17%)",
            boxShadow:
              "0 -1px 2px #e5faff, 0 -6px 18px #398bffbd,0 -16px 55px #3069ea99,inset 0 4px 16px #5295fa99",
            transform: "rotate(-8deg)",
          }}
        />
      </div>
      <SectionMenu
        className="ndd-sky"
        style={{
          width: "min(100%,222px)",
          marginTop: 24,
          fontFamily: "Inter,system-ui,sans-serif",
        }}
        label="Browse backgrounds"
        items={[
          { label: "Silk Field", href: "https://ndd-ui.vercel.app/components/silk-field" },
          { label: "Dot Terrain", href: "https://ndd-ui.vercel.app/components/dot-terrain" },
          { label: "Orbit", href: "https://ndd-ui.vercel.app/components/orbit" },
        ]}
      />
    </div>
  )
}
