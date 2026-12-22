# MotionCare design rules

The look follows the team's pitch deck: charcoal, off-white and BTU orange. The concept is called the
Digital Workshop.

## Principles

- **The plate is the signature.** The Georgian number plate (`Plate`) identifies a car wherever a car is the subject.
- **One main action per screen.** Orange is for that action, the current step, and little else.
- **Demo controls live in one sheet.** Product screens show only what a real user would see. The one exception is the simulated locker scan.
- **Say it plainly.** "Bays in use", not "Utilization". Sentence case, no jargon, no claims the prototype cannot back up.

## Tokens

`theme/tokens.json` is the only place colours and radii are defined. Tailwind and `theme/index.ts` both read it.

- Font: Overpass (400, 600, 700). It has the ₾ sign; check any replacement for it.
- Text styles: only the `Txt` variants. Use `tabular` for figures that change or line up.
- Chart colours: `chartBefore` for 2026, `chartNow` for smart booking. This pair passed a colour-blindness check; re-test if you change it.
- Light theme only.

## Building blocks

| Need | Use |
|---|---|
| Page with title and optional fixed footer | `Screen` |
| Nothing to show yet | `EmptyScreen`, with the action that fixes it |
| Titled block | `Section` |
| List of related rows | `Group` with `Row`, `PressRow` or `Fact` |
| State of something | `Status`: icon and words, never colour alone |
| A sentence that explains a state | `Notice` |

## Avoid

- Gradients on UI, tinted pills, icons in coloured tiles, a card around every item
- All-caps labels, and long dashes, middots or arrows in visible text
- Decorative charts. If the number says it, leave the chart out
- Touch targets under 44 pt
- Haptics on ordinary navigation. Keep them for choices and consequences
