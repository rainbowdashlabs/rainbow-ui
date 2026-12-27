# rainbow-ui

Shared UI kit for RainbowDashLabs apps built with Vue and Nuxt: design tokens, theming, generic
components, Discord building blocks and lint rules.

The package ships its source. Apps compile the `.vue` and `.ts` files with their own Vite, so there
is no build step in the kit and a change here is live in the app at once.

## Using it locally

The kit is not published to npm yet. Apps depend on the checkout by path:

```json
{
  "dependencies": {
    "@rainbowdashlabs/rainbow-ui": "file:../../library/rainbow-ui"
  }
}
```

Adjust the relative path to where the app lives next to this repository. Then add the module to
`nuxt.config.ts`:

```ts
export default defineNuxtConfig({
    modules: ['@nuxtjs/i18n', '@rainbowdashlabs/rainbow-ui/nuxt'],
    rainbowUi: {},
})
```

The module registers the components for auto-import, adds the stylesheet with Tailwind and merges
the kit's German and English texts into `@nuxtjs/i18n` for the app's German and English locales, which it reads
from the top-level `i18n` key of `nuxt.config.ts`. Apps that add Tailwind or the stylesheet
themselves switch that off with `tailwind: false` or `css: false`.

An app whose CI cannot see this repository next to it does not build its frontend in CI until the
kit is released.

## Theme

The module paints the theme into the first response, so a page never flashes the stock colours.
What an app offers is its theme policy:

```ts
rainbowUi: {
    theme: {
        endpoint: '/api/v1/theme',
        policy: {enabledThemes: ['ember', 'midnight']},
    },
}
```

`policy` is the app's own base. `endpoint` is the backend route the server fetches (cached for a
minute) and lays over it. A path is joined with the runtime config `rainbowUi.backendUrl`
(`NUXT_RAINBOW_UI_BACKEND_URL`), else the app's `backendUrl`. The endpoint returns JSON of this
shape, every field optional:

```json
{
  "defaultTheme": "ember",
  "defaultFeel": "ROUNDED",
  "lockFeel": false,
  "allowUserTheme": true,
  "enabledThemes": ["ember", "midnight"],
  "customThemeColors": "{\"light\":{\"primary\":\"#ff6421\"}}"
}
```

Users choose within the policy with `ThemeSelector` or `ThemeToggle`; their choice is kept in
localStorage unless the app sets its own storage with `setThemeStorage`.

## Developing

Node comes from `shell.nix`:

```sh
nix-shell --run 'npm install'
nix-shell --run 'npm run prepare:playground'
nix-shell --run 'npm run dev'
nix-shell --run 'npm run verify'
```

`npm run dev` starts the playground, the style guide of every component in both languages.
`npm run verify` runs the type checks, the tests and the playground build, as CI does.

## License

AGPL-3.0-only, see [LICENSE.md](LICENSE.md).
