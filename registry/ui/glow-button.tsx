"use client"

/*
MIT License

Copyright (c) 2026 NDD Studio

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
import { forwardRef, type ComponentPropsWithoutRef } from "react"

export type GlowButtonProps = ComponentPropsWithoutRef<"button"> & {
  glowColor?: string
}

export const GlowButton = forwardRef<HTMLButtonElement, GlowButtonProps>(function GlowButton(
  {
    glowColor = "var(--ndd-accent, #ff8518)",
    type = "button",
    disabled,
    style,
    onPointerMove,
    onPointerLeave,
    ...props
  },
  ref,
) {
  return (
    <button
      {...props}
      type={type}
      ref={ref}
      disabled={disabled}
      style={{
        border: "1px solid #ffffff35",
        borderRadius: "var(--ndd-radius, 999px)",
        minHeight: 44,
        padding: "var(--ndd-space, 0.75em) 1.4em",
        color: "var(--ndd-on-accent, #fff)",
        font: "inherit",
        backgroundColor: "var(--ndd-accent, #18181b)",
        backgroundImage: `radial-gradient(100px 68px at var(--ndd-x, 50%) var(--ndd-y, 130%), color-mix(in srgb, ${glowColor} 48%, transparent), transparent)`,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.55 : 1,
        outlineOffset: 4,
        ...style,
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (
          event.defaultPrevented ||
          disabled ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return
        const button = event.currentTarget
        const bounds = button.getBoundingClientRect()
        button.style.setProperty("--ndd-x", `${event.clientX - bounds.left}px`)
        button.style.setProperty("--ndd-y", `${event.clientY - bounds.top}px`)
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--ndd-x")
        event.currentTarget.style.removeProperty("--ndd-y")
        onPointerLeave?.(event)
      }}
    />
  )
})
