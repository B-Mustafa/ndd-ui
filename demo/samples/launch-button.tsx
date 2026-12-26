"use client"
import { useState, useEffect } from "react"
import { LaunchButton } from "../../registry/ui/launch-button"

export default function Example() {
  const [step, set] = useState(0)
  useEffect(() => {
    if (!step) return
    const timer = setTimeout(() => set(step === 1 ? 2 : 0), step === 1 ? 1850 : 1750)
    return () => clearTimeout(timer)
  }, [step])
  return (
    <LaunchButton
      status={step === 1 ? "launching" : step === 2 ? "done" : "idle"}
      onClick={() => set(1)}
    />
  )
}
