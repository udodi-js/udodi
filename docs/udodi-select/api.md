---
title: API Reference
description: Reference Udodi Select component props, option records, value ownership, callbacks, and form behavior.
---

# API Reference

Import `UdodiSelect` from `udodi-select` and call it with props inside an Udodi component template:

```js
import { createComponent, html } from "udodi";
import { UdodiSelect } from "udodi-select";

const CountryField = createComponent({
  template: html`
    ${UdodiSelect({
      options: [{ value: "ng", label: "Nigeria" }],
      ariaLabel: "Country",
    })}
  `,
});
```

The factory returns an ordinary Udodi component placeholder. Pass props whose values may change after creation using `bindProp()` from `udodi`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `UdodiSelectOption[]` or live binding | `[]` | Available option records. |
| `value` | primitive, primitive array, `null`, or live binding | `undefined` | Controlled value. Supplying it makes the parent the value owner. |
| `defaultValue` | primitive, primitive array, `null`, or live binding | empty | Initial uncontrolled value; later changes do not reset selection. |
| `placeholder` | string or live binding | `"Select an option"` | Text shown when nothing is selected. |
| `multiple` | boolean or live binding | `false` | Enables array-valued selection and selected tags. |
| `searchable` | boolean or live binding | `false` | Shows a local search input filtered by label and description. |
| `clearable` | boolean or live binding | `false` | Shows a clear button while a value is selected. |
| `disabled` | boolean or live binding | `false` | Disables interaction and omits selected values from FormData. |
| `class` | string or live binding | — | Extra class merged with `udodi-select` on the root. |
| `popupClass` | string or live binding | — | Extra class applied to the teleported popup for instance-specific styling. |
| `renderValue` | `(option, { escape }) => string` | — | Returns a custom HTML template for the selected value. The template is sanitized before insertion. |
| `id` | string or live binding | generated | Root id and prefix for the generated listbox id. |
| `placement` | `UdodiSelectPlacement` or live binding | `"bottom-start"` | Preferred popup side and alignment. |
| `offset` | number or live binding | `4` | Pixel gap between trigger and popup. |
| `collisionPadding` | number or live binding | `8` | Minimum spacing from viewport edges. |
| `invalid` | boolean or live binding | `false` | Reflects invalid state in root data and trigger ARIA. |
| `ariaLabel` | string or live binding | — | Accessible name for the combobox trigger. |
| `name` | string or live binding | — | Hidden FormData field name and Udodi Forms field name. |
| `required` | boolean or live binding | `false` | Reflects required state and enables built-in empty validation unless `validate` is provided. |
| `formController` | live form controller binding | — | Controller from the containing `@form`. Requires Udodi 1.2.0 or a compatible newer 1.x release. |
| `validate` | `(value, context) => boolean \| string \| Promise` | required-only check when `required` | Custom field validator. Return `true` or an error message. |
| `trigger` | validation trigger string or live binding | `"live"` | One or more of `live`, `lazy`, and `submit`, separated by spaces. |
| `onChange` | `(value, option) => void` | — | Called for user selection, tag removal, and clear only. |
| `onFormValueChange` | `(value, { source }) => void` | — | Receives form controller writes and resets in controlled mode. |

`MaybeReactive<T>` props accept a snapshot or Udodi `ReactiveBinding<T>`. Use `bindProp(() => ctx.someState)` for values that should track reactive state.

## Option record

```ts
interface UdodiSelectOption<Value extends string | number | boolean = string> {
  value: Value;
  label: string;
  description?: string;
  image?: string;
  disabled?: boolean;
}
```

Values must be strings, numbers, or booleans. Duplicate values after the first and malformed option records are ignored. Labels and descriptions are rendered as text. Unsupported image URL schemes are omitted.

## Custom selected value

`renderValue(option, { escape })` returns an HTML template for the selected value in single-select mode. It runs again when the selected option changes, including controlled value updates. Multiple-select mode keeps its selected-count summary. Use Udodi's `html` tag and escape dynamic text and attribute values:

```js
renderValue: (option, { escape }) => {
  const flag = option.image
    ? `<img class="country-flag" src="${escape(option.image)}" alt="">`
    : "";

  return html`<span class="country-value">${flag}<span>${escape(option.label)}</span></span>`;
}
```

The returned markup is sanitized before insertion. Event handlers, Udodi directives, inline styles, unsafe URLs, scripts, embedded documents, and interactive controls are removed to preserve combobox behavior. Use classes and application CSS for presentation. Without `renderValue`, the selected label and placeholder render as usual.
## Placement values

```ts
type UdodiSelectPlacement =
  | "bottom-start" | "bottom" | "bottom-end"
  | "top-start" | "top" | "top-end";
```

If the preferred side lacks room and the opposite side has more room, the popup flips. The final position is written to the popup's `data-placement` attribute. See [Popup Placement](./popup-placement.md).

## Value and callback semantics

In single mode, the selected value is one primitive or `null`. In multiple mode it is an array. `onChange` receives `(nextValue, selectedOption)` for a selection, `(null, null)` when a single value is cleared, or `([], null)` when multiple values are cleared.

The component does not mutate option records or supplied arrays. In controlled mode, `onChange` does not change `value`; update the parent state in the callback. Form controller writes and resets go through `onFormValueChange(value, { source })` and do not call `onChange`. The source is `"controller"` or `"reset"`.

## Native form values

When `name` is provided, Udodi Select renders one hidden input per selected value. Multiple values become repeated entries with the same name. Cleared values and disabled selects are omitted from successful FormData submission.

For form controller registration, validation triggers, and reset behavior, see [Udodi Forms](./forms.md).
