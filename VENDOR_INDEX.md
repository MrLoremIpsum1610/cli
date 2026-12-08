# Vendor Components Index

Import from `@/components/vendor/quix`:

- `QuixProgress`
  - `type`: `"timeline" | "step-segments" | "ring-list" | "checklist" | "storage-bar" | "file-upload" | "install" | "half-arc"`
  - Props: `type`, `color?: string`, `steps?: string | readonly string[]`, `details?: string | readonly string[]`, `size?: number`, `current?: number`, `value?: number`, `paused?: boolean`, `speed?: number`, `dir?: "rtl" | "ltr"`, `className?: string`

- `QuixToggle`
  - `type`: `"gradient-dot" | "arrow-swipe" | "label-pill" | "gold-rocker" | "power-gradient" | "carbon" | "sky"`
  - Props: `type`, `color?: string`, `labels?: string | readonly string[]`, `size?: number`, `checked?: boolean`, `paused?: boolean`, `onChange?: (checked: boolean) => void`, `className?: string`

- `QuixLoader`
  - `type`: `"dot-grid-percent" | "multi-arc-percent" | "dot-sparkle"`
  - Props: `type`, `size?: number`, `color?: string`, `speed?: number`, `value?: number`, `text?: string`, `paused?: boolean`, `className?: string`
