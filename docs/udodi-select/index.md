---
title: Udodi Select
description: Build accessible single and multiple selection controls with Udodi Select, including search, Udodi Forms integration, and anchored popup placement.
---

# Udodi Select

Udodi Select is a native Udodi component for choosing one or more values from a list. It follows Udodi's component, binding, template, and lifecycle conventions, and plugs into Udodi Forms through the public `registerFormField()` adapter API.

The package intentionally ships without CSS. You control its visual design while the component supplies its interaction state, keyboard behavior, accessibility attributes, hidden form values, and popup positioning.

## What you can build

- Single or multiple selection from primitive values.
- Searchable options filtered by label and description.
- Options with descriptions, images, and disabled states.
- Controlled values owned by your component, or uncontrolled values owned by the select.
- Form fields that participate in Udodi validation, controller updates, resets, and native `FormData`.
- Popups teleported to Udodi's overlay root and kept anchored to the trigger as the page moves.
- Fully consumer-styled controls with root classes, a unique teleported-popup hook, per-instance `popupClass`, stable `data-part` hooks, and custom selected-value templates.

## Install

Install Udodi and Udodi Select in your application:

::: code-group

```html [CDN]
<script src="https://cdn.jsdelivr.net/npm/udodi@1.2.0/dist/index.global.js"></script>
<script src="https://cdn.jsdelivr.net/npm/udodi-select@1.0.3/dist/udodi-select.global.js"></script>
```

```sh [npm]
npm install udodi udodi-select
```

```sh [pnpm]
pnpm add udodi udodi-select
```

```sh [yarn]
yarn add udodi udodi-select
```

```sh [bun]
bun add udodi udodi-select
```

:::

Udodi is a peer dependency. Use Udodi **1.2.0 or a compatible newer 1.x release**; Forms integration uses the public `registerFormField()` API introduced in 1.2.0.

When using the CDN build, load Udodi before Udodi Select. Udodi is available as `window.Udodi`, and Udodi Select is available as `window.UdodiSelect`.

## A small example

Use `UdodiSelect()` as a component factory inside an ordinary Udodi template. Bind values and options that can change after component creation with `bindProp()`:

```js
import { bindProp, createComponent, html, render } from "udodi";
import { UdodiSelect } from "udodi-select";

const CountryPicker = createComponent({
  state: () => ({
    countries: [
      { value: "ng", label: "Nigeria" },
      { value: "gh", label: "Ghana" },
    ],
    country: "",
  }),

  methods: {
    selectCountry(value) {
      this.country = value;
    },
  },

  template: (ctx) => html`
    <section>
      <span>Country</span>
      ${UdodiSelect({
        id: "country-picker",
        ariaLabel: "Country",
        options: bindProp(() => ctx.countries),
        value: bindProp(() => ctx.country),
        placeholder: "Choose a country",
        searchable: true,
        clearable: true,
        onChange: ctx.selectCountry,
      })}
    </section>
  `,
});

render(CountryPicker(), "#app");
```

`onChange` reports a user selection. In controlled mode, the handler updates the parent's value so the selected label stays in sync.

## How selection works

```text
                     ┌──────────────────────────────┐
                     │        Option records        │
                     └──────────────┬───────────────┘
                                    ▼
                     ┌──────────────────────────────┐
                     │       Rendered choices       │
                     └──────────────┬───────────────┘
                                    │ user selects or clears
                                    ▼
                     ┌──────────────────────────────┐
                     │     onChange(value, option)  │
                     └──────────────┬───────────────┘
                                    │
              ┌─────────────────────┴─────────────────────┐
              ▼                                           ▼
┌─────────────────────────────┐            ┌────────────────────────────┐
│ CONTROLLED                  │            │ UNCONTROLLED               │
│ Parent handles onChange and │            │ Select stores the value    │
│ writes the next "value"     │            │ in its internal state      │
└──────────────┬──────────────┘            └──────────────┬─────────────┘
               └─────────────────────┬────────────────────┘
                                     ▼
                   ┌──────────────────────────────────┐
                   │ Updated selection label or       │
                   │ tags FormData values, if named   │
                   └──────────────────────────────────┘
```

In controlled mode, the parent must write the new value back from `onChange`; the select does not update a controlled prop itself. Form-controller writes and resets follow the separate `onFormValueChange` callback. In multiple mode, `value` and `onChange` use arrays. The select does not mutate option objects or supplied value arrays. FormData values appear only when `name` is set.

## Guides

### Start here

- [Getting Started](./getting-started.md) — Build and mount your first select.
- [Options and Values](./options-and-values.md) — Configure options, controlled and uncontrolled values, search, and multiple selection.

### Integrate with your application

- [Udodi Forms](./forms.md) — Register the select as a validated form field and synchronize controller updates.
- [Popup Placement](./popup-placement.md) — Configure preferred placement, viewport collision handling, popup updates, and popup classes.
- [Styling](./styling.md) — Style root and teleported popup instances, state, options, and custom selected values.
- [Accessibility and Keyboard](./accessibility.md) — Name the control and use its keyboard interactions.

### Look things up

- [API Reference](./api.md) — Full prop, option, callback, and value reference.
- [Troubleshooting](./troubleshooting.md) — Resolve common setup and integration issues.

## Compatibility

The package is published as `udodi-select` with a `^1.2.0` Udodi peer range. The Forms adapter relies on the public `registerFormField()` API introduced in Udodi 1.2.0. Basic rendering and native `FormData` controls are part of the same Udodi Select component.

