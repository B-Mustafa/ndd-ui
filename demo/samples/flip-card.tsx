"use client"

import { FlipCard } from "../../registry/ui/flip-card"

export default function Example() {
  return (
    <FlipCard
      front={
        <>
          <b>Forma</b>
          <strong style={{ fontSize: 26 }}>Studio Pass</strong>
        </>
      }
      back={
        <>
          <b>Member 0128</b>
          <span>Design studio access</span>
        </>
      }
    />
  )
}
