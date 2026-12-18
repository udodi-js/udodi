---
title: Troubleshooting
description: Diagnose common Udodi Select installation, binding, form registration, styling, and popup placement issues.
---

# Troubleshooting

Use this guide to diagnose common setup and integration problems.

## The component does not render

Check that both `udodi` and `udodi-select` are installed, and that the bundler resolves the package's ESM export. Import the component from the package root:

```js
import { UdodiSelect } from "udodi-select";
```

The component must be invoked inside an Udodi template created with `html` or an equivalent supported template form.

## Options or values do not update

Plain values are snapshots. For options, selected values, or props that change after the child is created, pass a live Udodi binding:

```js
options: bindProp(() => ctx.options),
value: bindProp(() => ctx.selected),
```

In controlled mode, `onChange` must write the new value back to the state used by the `value` binding. If the select should own its value, omit `value` and use `defaultValue` only for initialization.

## Form validation does not run

Verify all of the following:

1. The native form has `@form="formName"`.
2. The select has a stable `name`.
3. `formController` is a live binding to `ctx.ud.forms.formName`.
4. The application uses Udodi 1.2.0 or a compatible newer 1.x release.
5. `validate` returns `true`, an error string, or a promise for either.

The controller binding should look like:

```js
formController: bindProp(() => ctx.ud.forms.profile)
```

For controlled values, also update parent state in `onFormValueChange`; controller writes and reset operations do not call `onChange`.

## The popup appears clipped or styles do not apply

The popup is teleported to the shared overlay root, outside `.udodi-select` in the DOM. A selector like `.udodi-select [data-part="popup"]` will not match. Use `[data-udodi-select-popup]` for shared popup styles or set `popupClass` for one instance. See [Styling](./styling.md).

The component positions the popup while it is open. Avoid overriding its fixed positioning and calculated `top`, `left`, `max-height`, and `overflow-y` styles. Configure `placement`, `offset`, and `collisionPadding` instead.

## The select is not included in FormData

Set `name` to create hidden successful inputs. A cleared field contributes no FormData entry. A disabled select is omitted. In multiple mode, read repeated values with `FormData.getAll(name)`.

## The trigger has no accessible name

Set `ariaLabel` to a meaningful string, for example `ariaLabel: "Billing country"`. A surrounding `<label for>` does not label the internal trigger button through the select's root `id`.

## More help

- [API Reference](./api.md) for supported props and callback signatures.
- [Udodi Forms](./forms.md) for field registration and validation.
- [Accessibility and Keyboard](./accessibility.md) for naming and interaction behavior.
