---
title: Getting Started
description: Install Udodi Select and create a working single or multiple select in an Udodi component.
---

# Getting Started

This guide installs Udodi Select, creates a component with a controlled value, and renders it into the page. You should know the basics of [`createComponent()`](../fundamentals/components.md), [`html`](../templates/index.md), and [`render()`](../quick-start.md).

## Install

::: code-group

```html [CDN]
<script src="https://cdn.jsdelivr.net/npm/udodi@1.2.0/dist/index.global.js"></script>
<script src="https://cdn.jsdelivr.net/npm/udodi-select@1.0.2/dist/udodi-select.global.js"></script>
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

Udodi is a peer dependency, so your application should declare both packages. Use Udodi 1.2.0 or a compatible newer 1.x release when you need Udodi Forms integration.

For the CDN build, load Udodi before Udodi Select. The browser globals are:

```js
const { UdodiSelect } = window.UdodiSelect;
const { bindProp, createComponent, html, render } = window.Udodi;
```

The rest of this guide uses imports for package-manager installations. When using CDN globals, omit those imports and use `window.UdodiSelect` and `window.Udodi` APIs from the browser setup shown below.

## Add the mount point

Create a mount element in your HTML:

```html
<div id="app"></div>
```

## Create a controlled select

The parent component owns the options and selected value. `bindProp()` makes each prop live when the state can change after the child is created.

```js
import { bindProp, createComponent, html, render } from "udodi";
import { UdodiSelect } from "udodi-select";

const CountryPicker = createComponent({
  name: "CountryPicker",

  state() {
    return {
      countries: [
        { value: "ng", label: "Nigeria" },
        { value: "gh", label: "Ghana" },
        { value: "ke", label: "Kenya" },
      ],
      country: "",
    };
  },

  methods: {
    chooseCountry(value) {
      this.country = value;
    },
  },

  template: (ctx) => html`
    <main>
      <span>Country</span>

      ${UdodiSelect({
        id: "country",
        ariaLabel: "Country",
        options: bindProp(() => ctx.countries),
        value: bindProp(() => ctx.country),
        placeholder: "Select a country",
        searchable: true,
        clearable: true,
        onChange: ctx.chooseCountry,
      })}

      <p>Selected value: <span @text="country"></span></p>
    </main>
  `,
});

render(CountryPicker(), "#app");
```

The visible label helps identify the field, and `ariaLabel` gives the trigger its accessible name. The component's `id` is used for its root and generated listbox id; it does not automatically connect a surrounding `<label>` to the internal button, so keep `ariaLabel` (or another explicit accessible naming strategy) in place.

When the user chooses an option, `onChange(value, option)` runs. Because this example is controlled, `chooseCountry()` writes the new value back to `country`. Without that update, the parent remains the value owner and the displayed selection does not change.

## Use an uncontrolled value

Omit `value` when the select should own its selection. `defaultValue` is read when the component initializes; later changes to it do not reset the current value.

```js
UdodiSelect({
  options: bindProp(() => ctx.countries),
  defaultValue: "ng",
  onChange: ctx.logCountry,
})
```

This snippet belongs inside a component template, where `ctx` is available. `onChange` can still notify the parent about user actions.

## Enable multiple selection

Set `multiple: true` and keep an array in the parent:

```js
state() {
  return {
    countryCodes: [],
    countries: [
      { value: "ng", label: "Nigeria" },
      { value: "gh", label: "Ghana" },
      { value: "ke", label: "Kenya" },
    ],
  };
},
methods: {
  chooseCountries(values) {
    this.countryCodes = values;
  },
},
template: (ctx) => html`
  ${UdodiSelect({
    options: bindProp(() => ctx.countries),
    value: bindProp(() => ctx.countryCodes),
    multiple: true,
    searchable: true,
    onChange: ctx.chooseCountries,
  })}
`,
```

Multiple selection renders removable tags and keeps the popup open while options are toggled. See [Options and Values](./options-and-values.md) for selection details and [Udodi Forms](./forms.md) for field integration.

## Next steps

- Shape option data and handle values in [Options and Values](./options-and-values.md).
- Connect validation and form submission in [Udodi Forms](./forms.md).
- Add application-specific styles in [Styling](./styling.md).
