/** Shape and motion of a 36px square button or link around one `<Icon>`; give it an `aria-label`. */
export const iconButtonBase =
  'flex size-9 shrink-0 items-center justify-center rounded-md transition-[background-color,color,scale] duration-150 ease-ui active:scale-95 motion-reduce:active:scale-100';

/** Grey until hovered. Colours live apart from the base so an accent variant never fights them. */
export const iconButton = `${iconButtonBase} text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white`;

/** Filled with the accent: the control is on. */
export const iconButtonAccent = `${iconButtonBase} bg-fuchsia-700 text-white hover:bg-fuchsia-800 dark:ring-1 dark:ring-fuchsia-600 dark:ring-inset`;
