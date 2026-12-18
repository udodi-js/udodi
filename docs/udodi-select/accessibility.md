---
title: Accessibility and Keyboard
description: Name the Udodi Select combobox and use its listbox semantics, keyboard controls, and focus behavior.
---

# Accessibility and Keyboard

Udodi Select renders a button with `role="combobox"` and an associated listbox popup. It updates expanded, active-option, selected, disabled, required, and invalid ARIA state as the user interacts with it.

The component provides these semantics and interactions, but your application still needs to provide a meaningful accessible name and visible focus styling.

## Give the trigger an accessible name

Set `ariaLabel` to name the combobox:

```js
UdodiSelect({
  id: "billing-country",
  ariaLabel: "Billing country",
  options: bindProp(() => ctx.countries),
})
```

The `id` identifies the component root and prefixes its generated listbox id. A surrounding HTML `<label for>` does not directly label the internal trigger button, so use `ariaLabel` unless you provide another explicit labeling arrangement.

For a form field, also set `name`. `required` reflects required state and enables the built-in required check when no custom `validate` callback is provided. `invalid` reflects invalid state through `aria-invalid` and root styling data; bind it to your form error state when applicable.

## Keyboard interaction

| Key | Behavior |
| --- | --- |
| Arrow Down / Arrow Up | Opens the list and moves through enabled visible options. |
| Home / End | Moves to the first / last enabled visible option. |
| Enter / Space | Opens the list or selects the active option. |
| Escape | Closes the list and returns focus to the trigger. |
| Typing | In searchable mode, opens the list and filters by label and description. |

Disabled options are skipped during keyboard navigation and cannot be selected. In multiple mode, selecting an option keeps the list open. Each selected tag has a separate remove button with a label derived from its option label.

## Form focus and errors

When the select is registered with Udodi Forms, the trigger is the field's focus target. If submission validation fails, Udodi can focus the select trigger. Set `invalid` from the form controller's named error so visual styling and ARIA state stay aligned.

See [Udodi Forms](./forms.md) for the complete integration and [Styling](./styling.md) for focus-visible CSS examples.
