import { useState } from "react"
import { Icon } from "./icons"
import type { Design } from "./theme"
import { MotionTabs } from "../registry/ui/motion-tabs"
import { GlowButton } from "../registry/ui/glow-button"
import { Stepper } from "../registry/ui/stepper"
import { ContourKnot } from "../registry/ui/contour-knot"

const sizes = [
  { id: "A5", cost: 18, size: "148 × 210 mm" },
  { id: "A4", cost: 24, size: "210 × 297 mm" },
  { id: "A3", cost: 36, size: "297 × 420 mm" },
]
export function PrintShop({ design }: { design: Design }) {
  const [quantity, setQuantity] = useState(1)
  const [format, setFormat] = useState("A4")
  const [review, show] = useState(false)
  const size = sizes.find((option) => option.id === format)!
  const amount = "$" + size.cost * quantity
  return (
    <div className="print-shop">
      <div className="print-sleeve">
        <div className="edition">
          <div>
            <strong>
              Form
              <br />
              Series
            </strong>
            <span>№ 01</span>
          </div>
          <ContourKnot
            ink="#111111"
            color={design.accent}
            density={39}
            speed={0}
            style={{ aspectRatio: "1.25" }}
          />
          <div>
            <span>NDD Studio</span>
            <span>Contour</span>
          </div>
        </div>
      </div>
      <div className="shop-copy">
        <small>{review ? "Selection summary" : "Fine art print"}</small>
        <h2>Contour No. 01</h2>
        {review ? (
          <div className="summary" aria-live="polite">
            <p>
              {size.id} · {size.size}
            </p>
            <div>
              <span>
                {quantity} × ${size.cost}
              </span>
              <strong>{amount}</strong>
            </div>
            <p>Theme preview only. No order was placed.</p>
          </div>
        ) : (
          <>
            <p>Archival ink on uncoated 250 gsm paper.</p>
            <MotionTabs
              label="Print size"
              initialId={format}
              onSelect={setFormat}
              items={sizes.map((s) => ({
                id: s.id,
                label: s.id,
                content: (
                  <span>
                    {s.size} · ${s.cost} each
                  </span>
                ),
              }))}
            />
            <div className="quantity">
              <Stepper label="prints" min={1} max={10} value={quantity} onChange={setQuantity} />
              <strong aria-live="polite">{amount}</strong>
            </div>
          </>
        )}
        <GlowButton onClick={() => show(!review)}>
          {review ? "Edit selection" : "Review selection"}{" "}
          <Icon name={review ? "reset" : "arrow"} size={16} />
        </GlowButton>
      </div>
    </div>
  )
}
