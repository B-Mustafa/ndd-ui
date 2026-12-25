"use client"

import { useEffect, useRef, useState } from "react"
import { VinylDial } from "../../registry/ui/vinyl-dial"

const initial = { level: 63 }
// Keep the preview silent until a user gesture unlocks Web Audio.
const silent = {
  volume(_value = 0) {},
  close() {},
  async toggle() {
    return false
  },
}

// Like Tape Button, this example synthesizes a small loop locally on first play.
function createDeck() {
  const audio = new AudioContext()
  try {
    let started = false
    const rate = audio.sampleRate
    const buffer = audio.createBuffer(1, rate * 6, rate)
    const data = buffer.getChannelData(0)
    const chords = [
      [50, 57, 65, 72],
      [46, 53, 62, 69],
      [48, 55, 64, 71],
      [45, 52, 60, 67],
    ]
    chords.forEach((notes, bar) => {
      notes.forEach((note, voice) => {
        const hz = 440 * 2 ** ((note - 69) / 12)
        const start = Math.round((bar * 1.5 + [0, 0.1875, 0.375, 0.9375][voice]) * rate)
        for (let n = 0; n < rate * 1.5; n++) {
          const t = n / rate
          const wave = 2 * Math.PI * hz * t
          const envelope = Math.min(1, t * 90, (1.5 - t) * 12) * Math.exp(-3 * t)
          data[(start + n) % data.length] +=
            (voice ? 0.14 : 0.24) * envelope * (Math.sin(wave) + 0.18 * Math.sin(wave * 2.003))
        }
      })
    })
    const source = audio.createBufferSource()
    const gain = audio.createGain()
    gain.gain.value = 0
    source.buffer = buffer
    source.loop = true
    source.connect(gain)
    gain.connect(audio.destination)
    source.start()
    return {
      async toggle() {
        if (audio.state === "running" && started) await audio.suspend()
        else await audio.resume()
        started = true
        return audio.state === "running"
      },
      volume(value = 0) {
        gain.gain.setTargetAtTime((value / 100) ** 2, audio.currentTime, 0.018)
      },
      close() {
        void audio.close().catch(() => {})
      },
    }
  } catch (error) {
    void audio.close().catch(() => {})
    throw error
  }
}

export default function Example({ start = initial, onEdit = (_next = initial) => {} } = {}) {
  const [{ level }, set] = useState(start)
  const [playing, play] = useState(false)
  const [error, fail] = useState(false)
  const [busy, wait] = useState(false)
  const deck = useRef(silent)
  useEffect(
    () => () => {
      deck.current.close()
      deck.current = silent
    },
    [],
  )
  function update(value = 0) {
    deck.current.volume(value)
    set({ level: value })
    onEdit({ level: value })
  }
  async function toggle() {
    if (busy) return
    wait(true)
    fail(false)
    let player = deck.current
    try {
      if (player === silent) player = deck.current = createDeck()
      player.volume(level)
      const running = await player.toggle()
      if (player === deck.current) play(running)
    } catch {
      if (player !== deck.current) return
      player.close()
      deck.current = silent
      play(false)
      fail(true)
    } finally {
      wait(false)
    }
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 480,
        containerType: "inline-size",
        fontFamily: "Inter,system-ui,sans-serif",
      }}
    >
      <style>{`
        .ndd-deck button:focus-visible { outline: 3px solid currentColor; outline-offset: 4px }
        @media (prefers-reduced-motion: no-preference) {
          .ndd-deck-arm { transition: transform .65s cubic-bezier(.25,.7,.24,1) }
          .ndd-deck button:active { transform: translateY(2px) }
        }
      `}</style>
      <div
        className="ndd-deck"
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          padding: "5%",
          gap: "4%",
          background:
            "linear-gradient(155deg,#ffffff22,transparent 65%,#0001),var(--ndd-accent,#ff6933)",
          boxShadow:
            "inset 0 1px 1px #ffffff90, inset 0 -3px 1px #0004, 0 2px 0 #171515, 0 14px 24px #0004",
          borderRadius: "4cqw",
          color: "var(--ndd-on-accent,#191716)",
          boxSizing: "border-box",
        }}
      >
        <VinylDial
          value={level}
          onChange={update}
          label="Volume"
          accent="#ffeac0"
          playing={playing}
          style={{ width: "72%", flexShrink: 0 }}
        />
        <div
          style={{
            flex: 1,
            display: "grid",
            justifyItems: "center",
            alignSelf: "end",
            gap: "2cqw",
            paddingBottom: "1cqw",
          }}
        >
          <svg
            viewBox="0 0 100 75"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              filter: "drop-shadow(1px 3px 1px #0005)",
            }}
          >
            <circle cx="85" cy="11" r="5.8" fill="#1f2021" />
            <circle cx="85" cy="11" r="4.8" fill="#bab9b5" />
            <circle cx="85" cy="11" r="4.2" fill="#383839" />
            <g
              className="ndd-deck-arm"
              style={{
                transformOrigin: "85% 14.667%",
                transform: playing ? "rotate(26deg)" : "rotate(-4deg)",
              }}
            >
              <path
                d="M85 8V34 Q85 38 82 40 L76 44"
                stroke="#121214"
                strokeWidth="2.8"
                fill="none"
              />
              <path
                d="M84.7 8V34 Q84.7 38 81.7 40 L75.7 44"
                stroke="#e8e5d8"
                strokeWidth="1.2"
                fill="none"
              />
              <rect x="82" y="5.5" width="6" height="4" rx=".7" fill="#242423" />
              <rect
                x="72"
                y="41.5"
                width="9"
                height="5.2"
                rx=".8"
                fill="#141415"
                transform="rotate(-34 76 44)"
              />
              <path d="M74 44v2" stroke="#f7e6bd" strokeWidth="1" transform="rotate(-34 74 45)" />
              <circle cx="85" cy="11" r="2" fill="#dee0dd" />
            </g>
          </svg>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause record" : "Play record"}
            aria-busy={busy}
            style={{
              display: "grid",
              placeItems: "center",
              height: "clamp(32px,11cqw,56px)",
              aspectRatio: "1",
              color: "#fff4da",
              background: "#1b1b1a",
              border: "1px solid #0008",
              borderRadius: "50%",
              padding: 0,
              cursor: "pointer",
              boxShadow: "inset 0 2px 1px #ffffff38,0 2px 0 #000a,0 4px 5px #0004",
            }}
          >
            <svg
              aria-hidden="true"
              width="50%"
              height="50%"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d={playing ? "M5 4h5v16H5zm9 0h5v16h-5z" : "M6 3l15 9-15 9z"} />
            </svg>
          </button>
          <span
            style={{
              fontSize: "clamp(9px,3.1cqw,15px)",
              fontWeight: 720,
              whiteSpace: "nowrap",
              fontVariantNumeric: "tabular-nums",
              letterSpacing: ".035em",
            }}
          >
            VOL {String(level).padStart(2, "0")}
          </span>
        </div>
        {error && (
          <span
            role="status"
            style={{ position: "absolute", bottom: "-2em", color: "#27241e", fontSize: 12 }}
          >
            Audio unavailable. Try again.
          </span>
        )}
      </div>
    </div>
  )
}
