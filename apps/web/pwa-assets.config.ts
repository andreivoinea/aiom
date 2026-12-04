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
    // The logo is transparent and fills its square: no extra margin.
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    // Android crops maskable icons to a circle of 40% radius; the logo reaches 43%.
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
