"use client"

import { useEffect, useRef, useState } from "react"
import { TapeButton } from "../../registry/ui/tape-button"

export default function Example() {
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const stop = useRef(() => {})

  useEffect(() => () => stop.current(), [])

  async function toggle() {
    if (playing) {
      stop.current()
      setPlaying(false)
      return
    }
    stop.current()
    setError(false)
    let cancelled = false
    try {
      const audio = new AudioContext()
      stop.current = () => {
        if (cancelled) return
        cancelled = true
        void audio.close().catch(() => {})
      }
      await audio.resume()
      if (cancelled) return
      // Synthesize one seamless bar. Each note fades out before the loop restarts.
      const rate = audio.sampleRate
      const buffer = audio.createBuffer(1, rate * 4, rate)
      const samples = buffer.getChannelData(0)
      const notes = [0, 7, 14, 16, 11, 7, 4, 14, 0, 7, 11, 19, 16, 7, 4, 11]
      for (const [i, note] of notes.entries()) {
        const frequency = 220 * 2 ** (note / 12)
        const start = Math.round((i * rate) / 4)
        for (let n = 0; n < rate / 4 && start + n < samples.length; n++) {
          const time = n / rate
          const phase = 2 * Math.PI * frequency * time
          const envelope =
            Math.min(1, time * 120) * Math.exp(-time * 15) * Math.min(1, (0.25 - time) * 90)
          samples[start + n] = 0.13 * envelope * (Math.sin(phase) + 0.21 * Math.sin(2 * phase))
        }
      }
      const source = audio.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.connect(audio.destination)
      source.start()
      setPlaying(true)
    } catch {
      if (cancelled) return
      stop.current()
      setPlaying(false)
      setError(true)
    }
  }
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 14 }}>
      <TapeButton
        aria-label="Play loop"
        playing={playing}
        onClick={toggle}
        style={{ minWidth: "13em" }}
      >
        {playing ? "Stop loop" : "Play loop"}
      </TapeButton>
      {error && <span role="status">Audio unavailable</span>}
    </div>
  )
}
