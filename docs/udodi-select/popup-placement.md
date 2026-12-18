---
title: Popup Placement
description: Configure preferred placement, collision handling, viewport updates, and instance-specific popup styling for Udodi Select.
---

# Popup Placement and Popup Styling

Udodi Select renders its options popup in Udodi's shared overlay root, outside the select's root element. The component measures the trigger and popup, then positions the popup with fixed coordinates relative to the viewport. Teleporting lets the popup escape many clipping and stacking contexts while keeping it anchored to the trigger.

This page covers the placement props, collision behavior, automatic position updates, CSS hooks, per-instance popup classes, and the geometry rules that application CSS should preserve.

## Set the preferred placement

Use `placement` to choose the preferred side and horizontal alignment:

| Value | Preferred position |
| --- | --- |
| `bottom-start` | Below the trigger, aligned to the logical start edge. **Default.** |
| `bottom` | Below the trigger, aligned to the logical start edge. |
| `bottom-end` | Below the trigger, aligned to the logical end edge. |
| `top-start` | Above the trigger, aligned to the logical start edge. |
| `top` | Above the trigger, aligned to the logical start edge. |
| `top-end` | Above the trigger, aligned to the logical end edge. |

Start and end are logical alignments: in right-to-left text direction, their physical left/right meaning is reversed. The bare `top` and `bottom` values use start alignment, so they behave like `top-start` and `bottom-start`.

```js
UdodiSelect({
  options: bindProp(() => ctx.countries),
  placement: "top-start",
  offset: 8,
  collisionPadding: 12,
})
```

| Prop | Default | Effect |
| --- | ---: | --- |
| `placement` | `"bottom-start"` | Preferred side and alignment. Invalid values fall back to `bottom-start`. |
| `offset` | `4` pixels | Gap between the trigger edge and the popup. Negative values are treated as zero. |
| `collisionPadding` | `8` pixels | Minimum clearance from the viewport edges. Negative values are treated as zero. |

Props can be live bindings. Changing `placement`, `offset`, or `collisionPadding` while the popup is open triggers a position update.

## How collision handling works

The requested placement is a preference. When the popup opens, the component:

1. Measures the trigger and the available viewport.
2. Computes the space above and below, including the configured gap and edge padding.
3. Uses the requested side unless the popup is too tall for that side and the opposite side has more room. In that case it flips vertically.
4. Constrains the popup's maximum height to the space available on the chosen side and enables vertical scrolling.
5. Aligns the popup to the trigger, then clamps its horizontal position so it stays within the viewport padding.

The popup's maximum width is limited to the viewport width minus both edge paddings. Its minimum width follows the trigger width, capped at that same available width. The component does not shrink the popup to fit its contents below the trigger width.

The component flips only when the current side cannot fit the measured popup and the other side has more available space. If neither side can fit the full popup, it uses the side with more room and lets the popup scroll vertically.

## Read the final placement

The popup receives a `data-placement` attribute after positioning. It contains the final vertical side and the requested alignment, for example `top-start`, `bottom-start`, or `top-end`. A bare `top` or `bottom` request is reported with the normalized `-start` alignment.

Use it when the popup surface or a decorative detail should reflect which side was chosen:

```css
.country-popup[data-placement^="top-"] {
  border-bottom-left-radius: 0.25rem;
  border-bottom-right-radius: 0.25rem;
}

.country-popup[data-placement^="bottom-"] {
  border-top-left-radius: 0.25rem;
  border-top-right-radius: 0.25rem;
}
```

The value describes the final side. The `placement` prop itself remains the requested preference; collision handling does not write a new value back to your component state.

## Position updates and cleanup

While open, Udodi Select schedules position updates when:

- The window or visual viewport resizes or scrolls.
- Any ancestor scroll container scrolls.
- The trigger or popup changes size.
- The placement-related props change.

Updates are coalesced through `requestAnimationFrame` when available. Closing or unmounting the select disconnects its resize observer, removes listeners, cancels a pending frame, and clears the geometry styles it applied.

The popup content can change size as search results filter or options update. Its resize observer measures the popup and schedules a new position.

## Style every popup

Use the unique `data-udodi-select-popup` marker to style popup surfaces without colliding with unrelated elements that use a generic `data-part="popup"` hook:

```css
[data-udodi-select-popup] {
  box-sizing: border-box;
  border: 1px solid #cbd5e1;
  border-radius: 0.5rem;
  background: white;
  color: #0f172a;
  box-shadow: 0 12px 28px rgb(15 23 42 / 0.16);
}

[data-udodi-select-popup] [data-part="option"] {
  padding: 0.625rem 0.75rem;
}
```

The popup is teleported, so `.udodi-select [data-part="popup"]` will not match it. The `data-udodi-select-popup` attribute is present on the popup itself; it is not placed on the root.

## Style one popup with `popupClass`

Pass `popupClass` when only one select's popup needs special sizing, color, or placement-aware details. The class is applied directly to the teleported popup, so it works even though the popup is outside the root:

```js
UdodiSelect({
  class: "billing-country-select",
  popupClass: "billing-country-menu",
  options: bindProp(() => ctx.countries),
  placement: "bottom-start",
})
```

```css
.billing-country-select [data-part="trigger"] {
  border-color: #64748b;
}

.billing-country-menu {
  border: 1px solid #94a3b8;
  border-radius: 0.5rem;
  background: #fff;
  box-shadow: 0 16px 32px rgb(15 23 42 / 0.2);
}

.billing-country-menu [data-part="option"][data-active="true"] {
  background: #e0f2fe;
}

.billing-country-menu[data-placement^="top-"] {
  transform-origin: bottom center;
}

.billing-country-menu[data-placement^="bottom-"] {
  transform-origin: top center;
}
```

`class` targets the root and its descendants. `popupClass` targets the popup and its descendants. They are separate props because a descendant selector from the root cannot cross the teleport boundary. `popupClass` accepts a string or a live binding to a string; changing it while open updates the popup class.

## Preserve the calculated geometry

The component writes inline geometry while the popup is open. Avoid overriding these properties:

| Property | Why it is managed |
| --- | --- |
| `position` | Keeps the popup in viewport coordinates. |
| `top`, `left` | Anchors it to the trigger and applies collision clamping. |
| `min-width`, `max-width` | Matches the trigger width and keeps the popup within the viewport. |
| `max-height`, `overflow-y` | Limits popup height and makes long lists scrollable. |
| `z-index` | Places the popup above ordinary page content. |
| `visibility` | Hides it until its first position is calculated. |

Style the surface and content instead: borders, radius, background, color, shadow, typography, option padding, and search field appearance. If the popup needs a different gap or alignment, use the props rather than CSS offsets.

The popup uses `z-index: 10000`. An application overlay with a higher stacking order can still cover it; manage app-wide layer tokens consistently if that happens.

## Limits to keep in mind

Teleporting avoids clipping from many overflow and stacking contexts because the popup is mounted in the shared overlay root. Fixed positioning is viewport-based, so do not add transforms or geometry overrides to the popup itself. The popup remains attached to the trigger during supported scroll and resize changes; it does not become a child of the trigger's container.

See [Styling](./styling.md) for all hooks and a complete stylesheet, and [Troubleshooting](./troubleshooting.md) for common popup styling issues.
