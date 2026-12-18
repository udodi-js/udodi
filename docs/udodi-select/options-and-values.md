---
title: Options and Values
description: Define Udodi Select option data and manage controlled, uncontrolled, searchable, and multiple values.
---

# Options and Values

Udodi Select separates the list of available options from the selected value. Options describe what can be chosen; the selected value contains only a primitive option value.

## Define options

Each option has a primitive `value` and a string `label`. You can also provide descriptive text, an image, or disable one option:

```js
const countries = [
  {
    value: "ng",
    label: "Nigeria",
    description: "West Africa",
    image: "/images/flags/ng.svg",
  },
  {
    value: "gh",
    label: "Ghana",
    description: "West Africa",
  },
  {
    value: "xx",
    label: "Unavailable",
    disabled: true,
  },
];
```

Supported values are strings, numbers, and booleans. The selected value is submitted as a string by a native hidden input when the select has a `name`. Labels and descriptions render as text rather than HTML. Image URLs may be relative, `http:`, or `https:` URLs; unsupported schemes are not rendered.

The first option with a repeated value wins. Invalid option records are ignored. Udodi Select reads options without modifying the original objects.

If options change after the component is created, pass them as a live binding:

```js
options: bindProp(() => ctx.countries)
```

See [Getting Started](./getting-started.md) for the complete component setup.

## Customize the selected display

An option's `image` is shown in the popup option row. To show an image, flag, or other rich content in the trigger after selection, provide `renderValue(option, { escape })` in a component module that imports `html` from `udodi`. This callback applies to single-select mode and updates when the selected option changes. Multiple-select mode keeps its selected-count summary.

```js
renderValue: (option, { escape }) => html`
  <span class="country-value">
    ${option.image
      ? `<img class="country-flag" src="${escape(option.image)}" alt="">`
      : ""}
    <span>${escape(option.label)}</span>
  </span>
`
```

Escape dynamic text and attribute values. The returned markup is sanitized before insertion. See [Styling](./styling.md#custom-selected-value-templates) for the full template and CSS example.

## Controlled values

Supplying `value` makes the parent component the owner of the selection. Use a live binding for reactive state and update it from `onChange`:

```js
UdodiSelect({
  options: bindProp(() => ctx.countries),
  value: bindProp(() => ctx.country),
  onChange: (value, option) => {
    ctx.country = value;
    console.log(option?.label);
  },
})
```

`onChange(value, option)` only reports a user selection or a clear action. It does not itself change a controlled prop. In single mode, clearing reports `(null, null)`; in multiple mode, clearing reports `([], null)`.

## Uncontrolled values

Omit `value` to let the component manage selection state internally. Optionally set an initial selection with `defaultValue`:

```js
UdodiSelect({
  options: bindProp(() => ctx.countries),
  defaultValue: "ng",
})
```

`defaultValue` initializes the control and is not a reactive reset mechanism. Use a controlled `value` when the parent must update or reset selection over time.

## Multiple selection

Set `multiple: true` and provide an array value. Selection toggles values and reports a new array; the supplied array is not mutated.

```js
UdodiSelect({
  options: bindProp(() => ctx.countries),
  value: bindProp(() => ctx.countryCodes),
  multiple: true,
  onChange: (values) => {
    ctx.countryCodes = values;
  },
})
```

The trigger summarizes the number selected and each selected option appears as a tag with its own remove button. Clearing all values reports an empty array.

## Search and clear

`searchable: true` shows a search input in the popup. Filtering is local and case-insensitive against option labels and descriptions. It does not fetch remote results or perform server-side filtering.

`clearable: true` shows a separate clear button when a value is selected. `placeholder` controls the empty trigger text. Set `disabled: true` to prevent user interaction; disabled options remain visible but cannot be selected or reached by keyboard navigation.

Use `onChange` for application behavior that should run after a user selects, removes, or clears an option. Form controller writes and resets are a separate path; see [Udodi Forms](./forms.md).
