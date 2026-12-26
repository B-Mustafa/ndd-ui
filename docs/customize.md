# Customize a preview

## Browse and test

Filter the [component gallery](https://ndd-ui.vercel.app/components) by name or interaction. Turn on **Backdrops** to see buttons on illustrated backgrounds. Choose JSX or TSX, then use the copy icon on a card to get its complete source. Open a component’s **Props** section for types, required fields and defaults.

Scroll inside any tall [block](https://ndd-ui.vercel.app/blocks) or [free page template](https://ndd-ui.vercel.app/templates). With a keyboard, focus the preview and use Page Down or Page Up. Use the toolbar to change width. Switch to **Code** and back to **Preview** to keep your selections and scroll position. **Restart preview** resets the example. The Pro designs are image previews with zoom controls.

## Tune the motion

Open [Polar Veil](https://ndd-ui.vercel.app/components/polar-veil), [Keyscape](https://ndd-ui.vercel.app/components/keyscape), [Ripple Glass](https://ndd-ui.vercel.app/components/ripple-glass), [Hyperbeam](https://ndd-ui.vercel.app/components/hyperbeam), [Melt Gradient](https://ndd-ui.vercel.app/components/melt-gradient), [Eclipse](https://ndd-ui.vercel.app/components/eclipse), [Contour Knot](https://ndd-ui.vercel.app/components/contour-knot), [Silk Field](https://ndd-ui.vercel.app/components/silk-field), [Dot Terrain](https://ndd-ui.vercel.app/components/dot-terrain), [Orbit](https://ndd-ui.vercel.app/components/orbit), [Prism Fold](https://ndd-ui.vercel.app/components/prism-fold) or [Light Trails](https://ndd-ui.vercel.app/components/light-trails). On narrow screens, the sliders button opens the controls.

Pick a swatch or use the custom color input. Speed changes the rate of motion. Density changes the amount of detail, such as rays, ripples or gradient folds. The pause button freezes the animation. Reset restores the original values. Your system’s reduced motion preference takes priority.

## Share your settings

Choose Fit, Tablet (768 px) or Phone (390 px) in the preview toolbar on wider screens. The preview uses the available space up to the selected width. These controls test layout inside a container. They do not emulate a device or change browser media queries. Expand the preview for more room.

The chain icon copies the selected width. For animated backgrounds it also copies the color, density, speed and pause settings. Try [Prism Fold at phone width](https://ndd-ui.vercel.app/components/prism-fold?width=390&color=b5d7ff&density=32&speed=0.6). A bookmark saves the example in this browser. It does not store custom values.

## Use your result

Choose Code and select JSX or TSX. Choose Usage to copy an example with the current settings. Choose Install and use the NDD UI CLI, the shadcn registry or manual installation. Adjust the import path for your app. Source shows the complete standalone component including the license. Blocks and templates have a single self-contained source file you can copy directly.

## Theme Studio

Open [Theme Studio](https://ndd-ui.vercel.app/themes). Use the print shop to try a size, quantity and selection summary together. The example accepts no orders. Choose any component from the preview menu to see it on its own.

Set an accent color, surface, font stack, radius and spacing. The studio picks black or white text for the accent. Use **Copy link** to share the appearance settings and selected example. The link excludes the quantity and print selection.

Use **Copy CSS** or **Download CSS** to add the variables and wrapper rule to your global stylesheet. Fonts use local fallbacks unless you load the typeface yourself. Apply the wrapper to a section of your page. For canvas effects pass the accent explicitly.

```jsx
import { Hyperbeam } from "@/components/ui/hyperbeam"

export function Artwork() {
  return (
    <section className="ndd-theme">
      <Hyperbeam color="var(--ndd-accent)" paused />
    </section>
  )
}
```

Each component uses the variables that apply to it. For example, Stepper uses the spacing and radius, while Motion Tabs uses the track, text, pill and active colors.
