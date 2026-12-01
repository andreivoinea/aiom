/**
 * The few icons the profile views need, as inline SVG in one place so a shared icon set can
 * replace them. Decorative: the button around each one carries the label.
 */
const svg = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2.5,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
  'aria-hidden': 'true',
  class: 'size-4',
} as const;

export const MinusIcon = () => (
  <svg {...svg}>
    <path d="M6 12h12" />
  </svg>
);

export const PlusIcon = () => (
  <svg {...svg}>
    <path d="M6 12h12M12 6v12" />
  </svg>
);

export const ResetIcon = () => (
  <svg {...svg}>
    <path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" />
    <path d="M4 4v4.5h4.5" />
  </svg>
);

/** A filled dot: the entry's level differs from the export's. */
export const EditedIcon = () => (
  <svg viewBox="0 0 8 8" aria-hidden="true" class="size-2 shrink-0">
    <circle cx="4" cy="4" r="4" fill="currentColor" />
  </svg>
);
