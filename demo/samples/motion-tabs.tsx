"use client"

import { MotionTabs } from "../../registry/ui/motion-tabs"

const periods = [
  {
    label: "7 days",
    value: "2,481",
    change: "+12.3%",
    data: [30, 42, 37, 31, 54, 73, 68, 51, 60, 89, 97, 78, 92, 100],
  },
  {
    label: "30 days",
    value: "9,762",
    change: "+8.4%",
    data: [15, 37, 30, 48, 43, 74, 51, 56, 41, 72, 62, 88, 70, 87],
  },
  {
    label: "90 days",
    value: "31,042",
    change: "+28.1%",
    data: [21, 18, 29, 22, 46, 38, 37, 58, 66, 74, 64, 76, 92, 100],
  },
]

export default function Example() {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 410,
        borderRadius: 22,
        padding: "clamp(14px, 5%, 24px)",
        boxSizing: "border-box",
        background: "#0e0e10",
        border: "1px solid #333337",
        color: "white",
        fontFamily: "Inter,system-ui,sans-serif",
      }}
    >
      <MotionTabs
        label="Reporting period"
        items={periods.map(({ label, value, change, data }) => ({
          id: label,
          label,
          content: (
            <div style={{ padding: "6px 3px" }}>
              <div style={{ fontSize: 14, color: "#bbb" }}>Unique visitors</div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "4px 0 23px" }}>
                <strong style={{ fontSize: 36, letterSpacing: "-0.05em" }}>{value}</strong>
                <span style={{ color: "#86eaba", fontSize: 14 }}>{change}</span>
              </div>
              <div
                aria-hidden="true"
                style={{ display: "flex", gap: "2%", height: 100, alignItems: "end" }}
              >
                {data.map((height, i) => (
                  <span
                    key={i}
                    style={{
                      flex: 1,
                      borderRadius: "4px 4px 0 0",
                      height: height + "%",
                      background: "linear-gradient(#ffa83e, #eb580d)",
                    }}
                  />
                ))}
              </div>
            </div>
          ),
        }))}
      />
    </div>
  )
}
