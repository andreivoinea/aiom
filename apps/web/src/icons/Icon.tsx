import { For, Show } from 'solid-js';
import { gameArt, type GameArtName } from './gameArt';

type Shape =
  | { readonly d: string }
  | { readonly cx: number; readonly cy: number; readonly r: number }
  | {
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
      readonly rx: number;
    };

/** Lucide icons (ISC, notice in public/LICENSE-Lucide.txt), only the ones the app uses. */
const icons = {
  'arrow-down': [{ d: 'M12 5v14' }, { d: 'm19 12-7 7-7-7' }],
  'arrow-left': [{ d: 'm12 19-7-7 7-7' }, { d: 'M19 12H5' }],
  'arrow-right': [{ d: 'M5 12h14' }, { d: 'm12 5 7 7-7 7' }],
  'arrow-up': [{ d: 'm5 12 7-7 7 7' }, { d: 'M12 19V5' }],
  ban: [{ cx: 12, cy: 12, r: 10 }, { d: 'M4.929 4.929 19.07 19.071' }],
  bomb: [
    { cx: 11, cy: 13, r: 9 },
    {
      d: 'M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95',
    },
    { d: 'm22 2-1.5 1.5' },
  ],
  'chevrons-up': [{ d: 'm17 11-5-5-5 5' }, { d: 'm17 18-5-5-5 5' }],
  'circle-alert': [
    { cx: 12, cy: 12, r: 10 },
    { d: 'M12 8v4' },
    { d: 'M12 16h.01' },
  ],
  funnel: [
    {
      d: 'M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z',
    },
  ],
  hourglass: [
    { d: 'M5 22h14' },
    { d: 'M5 2h14' },
    {
      d: 'M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22',
    },
    {
      d: 'M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2',
    },
  ],
  infinity: [
    {
      d: 'M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8',
    },
  ],
  layers: [
    {
      d: 'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z',
    },
    {
      d: 'M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12',
    },
    {
      d: 'M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17',
    },
  ],
  'layout-grid': [
    { x: 3, y: 3, width: 7, height: 7, rx: 1 },
    { x: 14, y: 3, width: 7, height: 7, rx: 1 },
    { x: 14, y: 14, width: 7, height: 7, rx: 1 },
    { x: 3, y: 14, width: 7, height: 7, rx: 1 },
  ],
  'maximize-2': [
    { d: 'M15 3h6v6' },
    { d: 'm21 3-7 7' },
    { d: 'm3 21 7-7' },
    { d: 'M9 21H3v-6' },
  ],
  minus: [{ d: 'M5 12h14' }],
  'package-open': [
    { d: 'M12 22v-9' },
    {
      d: 'M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z',
    },
    {
      d: 'M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13',
    },
    {
      d: 'M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z',
    },
  ],
  pencil: [
    {
      d: 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z',
    },
    { d: 'm15 5 4 4' },
  ],
  plus: [{ d: 'M5 12h14' }, { d: 'M12 5v14' }],
  search: [{ d: 'm21 21-4.34-4.34' }, { cx: 11, cy: 11, r: 8 }],
  sparkles: [
    {
      d: 'M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z',
    },
    { d: 'M20 2v4' },
    { d: 'M22 4h-4' },
    { cx: 4, cy: 20, r: 2 },
  ],
  star: [
    {
      d: 'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z',
    },
  ],
  target: [
    { cx: 12, cy: 12, r: 10 },
    { cx: 12, cy: 12, r: 6 },
    { cx: 12, cy: 12, r: 2 },
  ],
  telescope: [
    {
      d: 'm10.065 12.493-6.18 1.318a.934.934 0 0 1-1.108-.702l-.537-2.15a1.07 1.07 0 0 1 .691-1.265l13.504-4.44',
    },
    { d: 'm13.56 11.747 4.332-.924' },
    { d: 'm16 21-3.105-6.21' },
    {
      d: 'M16.485 5.94a2 2 0 0 1 1.455-2.425l1.09-.272a1 1 0 0 1 1.212.727l1.515 6.06a1 1 0 0 1-.727 1.213l-1.09.272a2 2 0 0 1-2.425-1.455z',
    },
    { d: 'm6.158 8.633 1.114 4.456' },
    { d: 'm8 21 3.105-6.21' },
    { cx: 12, cy: 13, r: 2 },
  ],
  user: [
    { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' },
    { cx: 12, cy: 7, r: 4 },
  ],
  wifi: [
    { d: 'M12 20h.01' },
    { d: 'M2 8.82a15 15 0 0 1 20 0' },
    { d: 'M5 12.859a10 10 0 0 1 14 0' },
    { d: 'M8.5 16.429a5 5 0 0 1 7 0' },
  ],
  'wifi-off': [
    { d: 'M12 20h.01' },
    { d: 'M8.5 16.429a5 5 0 0 1 7 0' },
    { d: 'M5 12.859a10 10 0 0 1 5.17-2.69' },
    { d: 'M19 12.859a10 10 0 0 0-2.007-1.523' },
    { d: 'M2 8.82a15 15 0 0 1 4.177-2.643' },
    { d: 'M22 8.82a15 15 0 0 0-11.288-3.764' },
    { d: 'm2 2 20 20' },
  ],
} satisfies Record<string, readonly Shape[]>;

type LucideName = keyof typeof icons;
export type IconName = LucideName | GameArtName;
const shapes: Readonly<Record<LucideName, readonly Shape[]>> = icons;

const isGameArt = (name: IconName): name is GameArtName => name in gameArt;

/**
 * Decorative: hidden from assistive tech, so the control around it needs its own label. Size comes
 * from `class` (`size-*`), and so does a Lucide icon's colour (`text-*`). A `game:` name shows that
 * game art instead: pixel art, kept crisp.
 */
export function Icon(props: { name: IconName; class?: string }) {
  const size = () => ['shrink-0', props.class ?? 'size-4'];
  return (
    <Show
      when={isGameArt(props.name) ? gameArt[props.name] : undefined}
      fallback={
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          class={size()}
        >
          <For each={isGameArt(props.name) ? [] : shapes[props.name]}>
            {(shape) =>
              'd' in shape ? (
                <path d={shape.d} />
              ) : 'r' in shape ? (
                <circle cx={shape.cx} cy={shape.cy} r={shape.r} />
              ) : (
                <rect
                  x={shape.x}
                  y={shape.y}
                  width={shape.width}
                  height={shape.height}
                  rx={shape.rx}
                />
              )
            }
          </For>
        </svg>
      }
    >
      {(file) => (
        <img
          src={`/game/${file()}`}
          alt=""
          loading="lazy"
          class={[...size(), 'object-contain [image-rendering:pixelated]']}
        />
      )}
    </Show>
  );
}
