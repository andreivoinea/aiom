import {
  defineConfig,
  minimal2023Preset,
} from '@vite-pwa/assets-generator/config';

/** neutral-950, the dark theme's page: the opaque icons sit on it. */
const background = '#0a0a0a';

// `pnpm --filter @aiom/web icons` writes the icons next to the source image; commit them.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    // The default (quality 60) reduces icons to a palette: the glow bands and the background shifts.
    png: { compressionLevel: 9, palette: false },
    // The logo is transparent and fills its square: no extra margin.
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    // Only a circle of 40% radius is safe from every mask shape. With 10% padding the ring and
    // symbols stay inside it; only the faint outer glow passes it.
    maskable: {
      ...minimal2023Preset.maskable,
      padding: 0.1,
      resizeOptions: { background },
    },
    // iOS fills transparency with black; give it the app's own dark instead.
    apple: {
      ...minimal2023Preset.apple,
      padding: 0,
      resizeOptions: { background },
    },
  },
  images: ['public/logo.png'],
});
