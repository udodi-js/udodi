---
title: Styling
description: Style Udodi Select with root classes, popup classes, data-part hooks, state attributes, and custom selected-value templates.
---

# Styling Udodi Select

Udodi Select ships no stylesheet and applies no visual theme. The component supplies the markup, interaction state, accessibility attributes, and popup positioning. Your application supplies colors, typography, spacing, borders, focus indicators, icons, motion, and responsive rules.

This guide explains how to target the component, including the popup that is rendered outside the root element. The examples are starting points; adapt them to your design system.

## Choose a styling scope

There are three useful scopes:

| Scope | Use it for | Selector or prop |
| --- | --- | --- |
| Root instance | Trigger, value, tags, and clear button for one select | `class` prop, then `.your-root-class [data-part="trigger"]` |
| Popup instance | Popup surface and its search, listbox, and options for one select | `popupClass` prop, then `.your-popup-class [data-part="option"]` |
| Every select popup | Shared popup rules across all Udodi Select instances | `[data-udodi-select-popup] [data-part="option"]` |

The popup is teleported to Udodi's overlay root. It is a sibling of the application content in the DOM, not a descendant of `.udodi-select`. A selector such as `.checkout-select [data-part="popup"]` therefore cannot reach it. Use `popupClass` or the unique `data-udodi-select-popup` attribute.

`class` applies to the component root. `popupClass` applies to the teleported popup itself. Both accept class names; neither adds styles by itself.

```js
UdodiSelect({
  class: "checkout-country-select",
  popupClass: "checkout-country-popup",
  options: bindProp(() => ctx.countries),
})
```

```css
.checkout-country-select [data-part="trigger"] {
  /* This select's trigger */
}

.checkout-country-popup {
  /* This select's popup */
}

.checkout-country-popup [data-part="option"] {
  /* This select's options */
}
```

For shared styles, use the unique popup marker:

```css
[data-udodi-select-popup] {
  /* Surface shared by every Udodi Select popup */
}

[data-udodi-select-popup] [data-part="option"] {
  /* Option rule shared by every popup */
}
```

A per-instance class and a shared attribute can be combined. Keep the popup class unique to your application to avoid collisions with other CSS.

## Styling hooks

The `data-part` attributes are stable selectors for the component's semantic pieces. Popup descendants should be scoped through `[data-udodi-select-popup]` or the class passed with `popupClass`.

### Root and trigger

| Hook | Element | Notes |
| --- | --- | --- |
| `[data-part="root"]` | Root wrapper | Also has class `udodi-select`. |
| `[data-part="tags"]` | Multiple-value tag group | Present for multiple mode. |
| `[data-part="tag"]` | One selected tag | Repeated for selected options. |
| `[data-part="tag-label"]` | Tag text | |
| `[data-part="tag-remove"]` | Tag removal button | Has an accessible label. |
| `[data-part="trigger"]` | Combobox button | Receives focus and opens the popup. |
| `[data-part="value"]` | Trigger display | Shows placeholder, label, summary, or custom `renderValue` output. |
| `[data-part="clear"]` | Clear button | Shown when clearable and a value is selected. |
| `[data-part="form-value"]` | Hidden successful input | Used for native form submission. |

### Teleported popup

| Hook | Element | Scope it with |
| --- | --- | --- |
| `[data-part="popup"]` | Popup container | `[data-udodi-select-popup]` or your `popupClass` |
| `[data-part="search"]` | Search input | Popup scope + `[data-part="search"]` |
| `[data-part="listbox"]` | List of options | Popup scope + `[data-part="listbox"]` |
| `[data-part="option"]` | One option row | Popup scope + `[data-part="option"]` |
| `[data-part="option-image"]` | Optional option image | Popup scope + `[data-part="option-image"]` |
| `[data-part="option-label"]` | Option label | Popup scope + `[data-part="option-label"]` |
| `[data-part="option-description"]` | Optional description | Popup scope + `[data-part="option-description"]` |
| `[data-part="empty"]` | No-results message | Popup scope + `[data-part="empty"]` |

The selected-value renderer owns its inner markup. Add your own classes there and style them through ordinary application CSS.

## State attributes

State attributes are written as strings, so match `"true"` explicitly:

| Element | Attribute | Meaning |
| --- | --- | --- |
| Root | `data-open` | Whether the popup is open. |
| Root | `data-disabled` | Whether interaction is disabled. |
| Root | `data-invalid` | Whether the field is invalid. |
| Root | `data-multiple` | Whether multiple selection is enabled. |
| Option | `data-active` | Whether keyboard navigation currently highlights the option. |
| Option | `data-selected` | Whether the option is selected. |
| Option | `data-disabled` | Whether the option cannot be selected. |
| Popup | `data-placement` | Final side and alignment after collision handling. |

The active option and selected option are different states. Arrow-key navigation changes `data-active`; it does not change `data-selected` until the user commits the choice.

```css
.checkout-country-select[data-invalid="true"] [data-part="trigger"] {
  border-color: #dc2626;
}

.checkout-country-select[data-disabled="true"] [data-part="trigger"] {
  cursor: not-allowed;
  opacity: 0.55;
}

.checkout-country-popup [data-part="option"][data-active="true"] {
  background: #eff6ff;
}

.checkout-country-popup [data-part="option"][data-selected="true"] {
  font-weight: 700;
}

.checkout-country-popup [data-part="option"][data-disabled="true"] {
  cursor: not-allowed;
  opacity: 0.45;
}
```

## Complete starting stylesheet

This example styles the trigger, an open/closed chevron, the popup, searchable input, option states, and selected tags. It is intentionally theme-neutral enough to adapt.

```css
.checkout-country-select {
  display: inline-flex;
  width: min(100%, 24rem);
  flex-direction: column;
  gap: 0.375rem;
  color: #172033;
  font: inherit;
}

.checkout-country-select [data-part="trigger"] {
  display: flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border: 1px solid #9aa5b5;
  border-radius: 0.5rem;
  background: #fff;
  color: inherit;
  text-align: left;
  font: inherit;
  cursor: pointer;
}

.checkout-country-select [data-part="trigger"]::after {
  width: 0.45rem;
  height: 0.45rem;
  flex: 0 0 auto;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  content: "";
  transform: translateY(-0.12rem) rotate(45deg);
  transition: transform 140ms ease;
}

.checkout-country-select[data-open="true"] [data-part="trigger"]::after {
  transform: translateY(0.12rem) rotate(225deg);
}

.checkout-country-select [data-part="trigger"]:focus-visible,
.checkout-country-select [data-part="clear"]:focus-visible,
.checkout-country-select [data-part="tag-remove"]:focus-visible {
  outline: 3px solid #93c5fd;
  outline-offset: 2px;
}

.checkout-country-select[data-invalid="true"] [data-part="trigger"] {
  border-color: #dc2626;
}

.checkout-country-select[data-disabled="true"] [data-part="trigger"] {
  cursor: not-allowed;
  opacity: 0.55;
}

.checkout-country-popup {
  box-sizing: border-box;
  overflow: auto;
  border: 1px solid #cbd2dc;
  border-radius: 0.5rem;
  background: #fff;
  color: #172033;
  box-shadow: 0 12px 30px rgb(15 23 42 / 0.18);
}

.checkout-country-popup [data-part="search"] {
  box-sizing: border-box;
  width: 100%;
  padding: 0.625rem 0.75rem;
  border: 0;
  border-bottom: 1px solid #e2e8f0;
  background: #fff;
  color: inherit;
  font: inherit;
}

.checkout-country-popup [data-part="search"]:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: -2px;
}

.checkout-country-popup [data-part="listbox"] {
  margin: 0;
  padding: 0.25rem;
  list-style: none;
}

.checkout-country-popup [data-part="option"] {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  padding: 0.625rem 0.75rem;
  border-radius: 0.375rem;
  cursor: pointer;
}

.checkout-country-popup [data-part="option"][data-active="true"] {
  background: #eff6ff;
}

.checkout-country-popup [data-part="option"][data-selected="true"] {
  font-weight: 700;
}

.checkout-country-popup [data-part="option"][data-disabled="true"] {
  cursor: not-allowed;
  opacity: 0.45;
}

.checkout-country-popup [data-part="option-image"] {
  width: 1.5rem;
  height: 1rem;
  flex: 0 0 auto;
  object-fit: cover;
}

.checkout-country-popup [data-part="option-description"] {
  margin-left: auto;
  color: #64748b;
  font-size: 0.875em;
}

.checkout-country-popup [data-part="empty"] {
  padding: 0.75rem;
  color: #64748b;
}

.checkout-country-select [data-part="tags"] {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.checkout-country-select [data-part="tag"] {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  border-radius: 999px;
  background: #e2e8f0;
}

.checkout-country-select [data-part="tag-remove"],
.checkout-country-select [data-part="clear"] {
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

@media (prefers-reduced-motion: reduce) {
  .checkout-country-select [data-part="trigger"]::after {
    transition: none;
  }
}
```

The arrow above is drawn with a CSS pseudo-element because the component does not inject an icon. Use `data-open` to rotate it. This keeps the visual decoration out of the accessible name.

## Custom selected-value templates

In single-select mode, `renderValue(option, { escape })` can return a custom HTML template. This is useful for a flag, avatar, status mark, or other rich presentation in the trigger. The callback runs again when the selected option changes.

```js
UdodiSelect({
  options: bindProp(() => ctx.countries),
  value: bindProp(() => ctx.country),
  renderValue: (option, { escape }) => html`
    <span class="country-value">
      ${option.image
        ? `<img class="country-flag" src="${escape(option.image)}" alt="">`
        : ""}
      <span>${escape(option.label)}</span>
    </span>
  `,
})
```

```css
.country-value {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.country-flag {
  width: 1.25rem;
  height: 0.875rem;
  object-fit: cover;
}
```

Escape dynamic text and attribute values with the provided helper. The returned markup is sanitized before insertion: event handlers, Udodi directives, inline styles, unsafe URLs, scripts, embedded documents, and nested interactive controls are removed. Use classes and application CSS for styling. The select retains the trigger, combobox role, and ARIA state; the renderer changes only its displayed contents. In multiple mode, the trigger keeps its selected-count summary and tags.

## Popup geometry and safe overrides

Udodi Select positions the popup with fixed viewport coordinates. It writes inline values for `position`, `top`, `left`, `min-width`, `max-width`, `max-height`, `overflow-y`, `z-index`, and `visibility`. These values keep the popup anchored and inside the viewport. Avoid overriding them with CSS; change `placement`, `offset`, or `collisionPadding` when you need a different position. Style the popup's surface, typography, and contents freely.

See [Popup Placement](./popup-placement.md) for the full placement and collision model.
