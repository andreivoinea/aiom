/** Grows a control's hit area 4px each way: 44px around a 36px control, as `size-11` elsewhere. */
export const hitArea = 'relative after:absolute after:-inset-1';

/** Shape and motion of a 36px square button or link around one `<Icon>`; give it an `aria-label`. */
export const iconButtonBase = `${hitArea} flex size-9 shrink-0 items-center justify-center rounded-md transition-[background-color,color,scale] duration-150 ease-ui active:scale-95 motion-reduce:active:scale-100`;

/** Grey until hovered. Colours live apart from the base so an accent variant never fights them. */
export const iconButton = `${iconButtonBase} text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white`;

/** A 36px button with an icon and a short visible label; the labels share one width. */
const labelButtonBase = `${hitArea} flex h-9 min-w-24 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium transition-[background-color,border-color,color,scale] duration-150 ease-ui active:scale-[0.97] motion-reduce:active:scale-100`;

/** The step the control invites: filled with the accent. */
export const accentButton = `${labelButtonBase} bg-fuchsia-700 text-white hover:bg-fuchsia-800 dark:ring-1 dark:ring-fuchsia-600 dark:ring-inset`;

/** A step back: neutral and bordered. */
export const outlineButton = `${labelButtonBase} border border-neutral-300 text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white`;
