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
