# rainbow-ui

Shared UI kit for RainbowDashLabs apps built with Vue and Nuxt: design tokens, theming, generic
components, Discord building blocks and lint rules.

The package ships its source. Apps compile the `.vue` and `.ts` files with their own Vite, so there
is no build step in the kit and a change here is live in the app at once.

## Installing

```sh
npm install @rainbowdashlabs/rainbow-ui
```

Then add the module to `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
    modules: ['@nuxtjs/i18n', '@rainbowdashlabs/rainbow-ui/nuxt'],
    rainbowUi: {},
})
```

The module registers the components for auto-import, adds the stylesheet with Tailwind and merges
the kit's German and English texts into `@nuxtjs/i18n` for the app's German and English locales,
which it reads from the top-level `i18n` key of `nuxt.config.ts`. Apps that add Tailwind or the
stylesheet themselves switch that off with `tailwind: false` or `css: false`.

To work on the kit and an app together, the app can depend on the checkout by path instead:

```json
{
  "dependencies": {
    "@rainbowdashlabs/rainbow-ui": "file:../../library/rainbow-ui"
  }
}
```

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

An app adds its own themes with `theme.themes`, keyed like the stock ones and of the same shape
(`ThemeDefinition`: a label, the colours of both modes and the feels it supports). They are offered
next to the stock themes, so `defaultTheme` and `enabledThemes` can name them; a key of a stock theme
replaces it. A translated name goes under `rui.theme.names.<key>` in the app's texts, else the label
shows.

Users choose within the policy with `ThemeSelector` or `ThemeToggle`; their choice is kept in
localStorage unless the app sets its own storage with `setThemeStorage`.

## Texts

Every text the kit shows lives under the `rui` namespace, in German and English (`src/i18n`). The
module merges them into the app's locales. An app replaces a text everywhere by defining the same
key, such as `rui.common.remove`, in its own locale files, and for one use through the component's
props: a `…Label` prop on single components, `labels` on the tables and on the Discord editors,
where it is handed down to every block inside. Texts in `i18n.config.ts` do not win over the kit's.
Without Nuxt, merge the catalogues as shown under Without Nuxt.

## Icons

Components draw icons from FontAwesome (`['fas', 'pen']`, `['fab', 'github']`) and Phosphor
(`['ph', 'fire-truck']`, or a stored `ph:fire-truck`) through `AppIcon`. Both register icon by icon,
so the bundle carries only what is used. The kit registers its own FontAwesome icons and bundles
no Phosphor ones; an app registers what it draws itself in a plugin, FontAwesome icons in the
library and each Phosphor icon as a global component under its `Ph…` name:

```ts
import {library} from '@fortawesome/fontawesome-svg-core'
import {faUser} from '@fortawesome/free-solid-svg-icons'
import {PhFireTruck} from '@phosphor-icons/vue'

export default defineNuxtPlugin(nuxtApp => {
    library.add(faUser)
    nuxtApp.vueApp.component('PhFireTruck', PhFireTruck)
})
```

The `icons` linter of `rainbow-lint` finds icons nothing registers.

## Discord

`@rainbowdashlabs/rainbow-ui/discord` holds the Discord pieces: channel, role, guild and emoji
pickers, mentions, a markdown renderer, message, embed and Components V2 previews, and the embed and
component editors with their JSON view and the checks against Discord's limits (`validate.ts`,
`payload.ts`). `DiscordSurface` gives a preview Discord's colours in the light or the dark look.

## Without Nuxt

The components are plain Vue. An app without the module does in its own Vite config what the module
does: one copy of each package the kit shares state through, the checkout readable by the dev
server, and Tailwind for the stylesheet.

```ts
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import {defineConfig} from 'vite'

export default defineConfig({
    plugins: [vue(), tailwindcss()],
    resolve: {
        dedupe: ['vue', 'vue-i18n', 'vue-router', 'reka-ui', '@vueuse/core',
            '@fortawesome/fontawesome-svg-core', '@fortawesome/vue-fontawesome'],
    },
    server: {fs: {allow: ['.', '../../library/rainbow-ui']}},
})
```

It sets up once while it starts what the module's plugin would, with its own texts merged over the
kit's so that its keys win (with `defu`, which the app adds to its dependencies, or any deep merge):

```ts
import '@rainbowdashlabs/rainbow-ui/style.css'
import {
    followModifierKeys, initTheme, messages, registerKitIcons, setLinkComponent, setPageTitleWriter,
} from '@rainbowdashlabs/rainbow-ui'
import {defu} from 'defu'
import {createApp, watchEffect} from 'vue'
import {createI18n} from 'vue-i18n'
import {RouterLink} from 'vue-router'
import App from './App.vue'
import {router} from './router'
import appMessages from './i18n'

registerKitIcons()
setLinkComponent(RouterLink)
setPageTitleWriter(title => watchEffect(() => {
    document.title = title()
}))

const app = createApp(App)
app.use(router)
app.use(createI18n({
    legacy: false,
    locale: 'de',
    fallbackLocale: 'en',
    messages: defu(appMessages, messages),
}))
app.mount('#app')
initTheme()
followModifierKeys()
```

Settings like these are made once for the whole app (`appSetting`), the same for every request a
server renders. State that differs between requests belongs in `useState`, state only the browser
writes in `browserRef`; the `no-module-state` rule holds apps to that.

## Lint preset

`@rainbowdashlabs/rainbow-ui/lint` is an ESLint flat config for apps on the kit:

```js
import {rainbowEslint} from '@rainbowdashlabs/rainbow-ui/lint'

export default await rainbowEslint({
    catalogues: {de: 'src/i18n/de.ts', en: 'src/i18n/en.ts'},
    layers: [{layer: 'api', above: ['components', 'views', 'pages']}],
})
```

It holds Vue, TypeScript and accessibility to their recommended rules, every text to the
catalogues (no raw text, no missing key, the same keys in every language, no unused key, valid
message syntax, no plurals unless `plurals: true`), templates to the kit's components (styled
controls, `ButtonRow`, `ActionsMenu` past three icon buttons, `RowLink` for rows that open a page,
confirmations through `useConfirmAction`), pages to a title and 500 lines, functions to 79 lines,
and module state to what is safe on a server. The options of `rainbowEslint` are documented on it
in `lint/eslint.mjs`; the rules are in `lint/plugin.mjs` under the `rainbow` prefix.

`rainbow-lint` runs ESLint with no warnings allowed and the script linters, configured by a
`rainbow-lint.config.mjs` next to the ESLint config:

```js
export default {
    sources: [{path: 'src', extensions: ['.ts', '.vue']}],
    duplication: '.jscpd.json',
    icons: {plugins: ['plugins/icons.ts'], sources: [{path: 'src', extensions: ['.ts', '.vue']}]},
    browserStorage: {catalogue: 'browser-storage.json', sources: 'src'},
    headers: true,
    standalone: true,
    apiTypes: {spec: '../src/main/resources/api/openapi.json', target: 'src/api/generated/schema.ts', banner: '/* SPDX-License-Identifier: MIT */'},
}
```

The comment linter allows only doc comments and one-line TODOs, the em dash linter keeps the em
dash out, `duplication` runs jscpd, `icons` finds unregistered icons, `browserStorage` compares the
storage catalogue with the keys the code uses, `headers` requires a license header in every file of
`sources`, `apiTypes` fails when the generated API types differ from what the committed OpenAPI
description generates, and `standalone` runs every linter again with only the frontend directory
present, except `api-types`, which reads the backend's description by design. That check needs the
description on disk, so it belongs in CI and local runs, not in an image that holds only the frontend.
`rainbow-lint` runs all of them, `rainbow-lint <name>` one of `eslint`, `duplication`,
`browser-storage`, `em-dash`, `comments`, `icons`, `headers`, `api-types` and `standalone`, and
`rainbow-lint --audit` all without failing.

`rainbow-api-types` writes the `target` of `apiTypes` from its `spec`: every schema as a root type,
and a constant object for each string enum, after the optional `banner`. It needs
`openapi-typescript` in the project; with TypeScript 6, add an `overrides` entry that gives it the
project's TypeScript (`"openapi-typescript": {"typescript": "$typescript"}`). A backend on Javalin
writes the description with aether's `api-spec` module.

## Developing

Node comes from `shell.nix`:

```sh
nix-shell --run 'npm install'
nix-shell --run 'npm run prepare:playground'
nix-shell --run 'npm run dev'
nix-shell --run 'npm run verify'
```

`npm run dev` starts the playground, the style guide of every component in both languages.
`npm run verify` runs the type checks, the kit's own lint, the tests and the playground build, as CI
does.

## Releasing

Raise `version` in `package.json` on main, then push a tag `v<version>` on that commit.
The publish workflow checks that the tag is on main and matches the version, runs `npm run verify` and
publishes to npm with provenance through npm's trusted publishing, so it needs no token.

## License

AGPL-3.0-only, see [LICENSE.md](LICENSE.md).
