# Registering Component-Backed Fields

The `registerFormField()` connects a custom component control to an Udodi form controller. Use it when the user's field is represented by a component rather than a native input that Udodi can read directly. Examples include custom selects, date pickers, rich text editors, and composite controls.

Native controls that use `@validate` do not need this adapter. A component-backed field must provide the runtime with its value, update, validation, focus, and event behavior.

## Import and registration

`registerFormField` is exported from the `udodi` package:

```js
import { registerFormField } from "udodi";
```

Call it after the component has mounted, passing a focusable element, an adapter, and the component context:

```js
registerFormField(focusElement, adapter, context);
```

Registration is deferred to a microtask. This gives the containing component time to process its `@form` directive before the adapter resolves the controller. Use `getController` when the controller is supplied through a live component prop:

```js
getController: () => context.formController
```

For example, inside a parent component template, pass the controller reactively alongside the component's controlled value and callbacks:

```js
template: (ctx) => html`
  <form @form="settings">
    ${CustomPicker({
      formController: bindProp(() => ctx.ud.forms.settings),
      value: bindProp(() => ctx.country),
      onFormValueChange: (value) => {
        ctx.country = value;
      },
      validate: ctx.validateCountry,
    })}
  </form>
`
```

If the controller is already available, the adapter may use `controller` directly instead. If resolution returns no controller in the deferred registration turn, the field is left unregistered. If a controller is found but does not implement `registerField()`, Udodi logs a warning.

## Adapter contract

The adapter requires a non-empty `name` and three functions: `getValue()`, `setValue(value, meta)`, and `validate(value, validationContext)`. The name is the key used by controller methods and `controller.errors`.

| Adapter member | Purpose |
| --- | --- |
| `name` | Stable form field name. |
| `getController()` or `controller` | Resolves or supplies the parent form controller. |
| `getValue()` | Returns the authoritative current value. |
| `setValue(value, { source })` | Applies a controller update or reset to component state. |
| `validate(value, context)` | Validates the current value and returns `true`, an error string, or a promise for either. |
| `focusTarget` | Element to focus after failed form submission; defaults to the `element` argument. |
| `eventTarget` | Element that receives value and composite focus/blur events; defaults to the `element` argument. |
| `eventName` | Committed-value event to observe; defaults to `input`. |
| `trigger` | Space-separated validation triggers: `live`, `lazy`, and/or `submit`; defaults to `live`. |

The complete TypeScript contract is `FormFieldAdapter<T>` in the public declarations. Registration throws if `element` is not an `HTMLElement`, the name is empty, `getValue`, `setValue`, or `validate` is missing, or a trigger token is not one of `live`, `lazy`, or `submit`.

## Minimal component example

This example shows the adapter boundary. A production component would also render its own UI and, if needed, native successful controls for `FormData`.

```js
import { createComponent, registerFormField } from "udodi";

const CustomPicker = createComponent({
  onMount(root, context) {
    const trigger = root.querySelector("button");

    registerFormField(
      trigger,
      {
        name: context.name,
        getController: () => context.formController,
        getValue: () => context.value,
        setValue(value, meta) {
          // Keep controlled component state in sync with form operations.
          context.onFormValueChange(value, meta);
        },
        validate: (value, validationContext) =>
          context.validate(value, validationContext),
        focusTarget: trigger,
        eventTarget: root,
        eventName: "change",
        trigger: "live lazy submit",
      },
      context,
    );
  },
});
```

`registerFormField()` registers its cleanup with the component context when `context.cleanup()` is available. It also returns a cleanup function. Component integrations should normally pass their Udodi context so unmounting can dispose the field automatically. If no cleanup-capable context is supplied, call the returned function yourself.

## Events and field state

Udodi listens for focus on `focusTarget` and for `ud:form-focus` on `eventTarget` to mark the field touched. Composite controls should emit `ud:form-focus` when focus enters the control. Emit `ud:form-blur` when focus leaves the entire composite control; moving focus between its internal elements should not count as blur.

When `eventTarget` emits the configured `eventName`, Udodi calls `getValue()`, updates the field's dirty state against the value captured at registration, and runs live validation if `live` is configured. Emit this event when the user commits a value, rather than for unrelated presentation changes.

Validation runs with this context:

```js
{
  trigger, // "live", "lazy", or "submit"
  element, // focusTarget
  event,   // initiating event, when available
  signal,  // AbortSignal for this validation run
}
```

Return `true` for success or an error string for failure. Other false-like results become `"Validation failed"`. A new validation run aborts the previous run for that field; use `signal` for cancellable asynchronous work. Errors are written to `controller.errors[name]` and update aggregate `valid` and `validating` state.

A `submit` trigger adds the adapter's validator to the form's submit validation pass. On failure, Udodi can focus `focusTarget`. The controller's sequential or parallel mode still governs how the form runs its validators.

## Controller writes and resets

The `controller.setValue(name, value)` calls `setValue(value, { source: "controller" })`, then dispatches the adapter's configured value event. This updates the component and lets the adapter refresh dirty state and live validation.

The `controller.resetField(name)` calls `setValue("", { source: "reset" })` when clearing the field, then dispatches `ud:form-sync` on `eventTarget`. A full `controller.reset()` calls `setValue(initialValue, { source: "reset" })` with the value captured during registration and also dispatches `ud:form-sync`. Use the `source` marker to distinguish controller operations from user-originated changes; do not report these operations as user selections unless that is intentional.

The adapter does not create a successful HTML form control. If the component must appear in `new FormData(form)`, render and synchronize a hidden input (or another native successful control) separately.

## Cleanup

On unregistration, Udodi aborts the field's pending validation, removes its event listeners and submit validator, deletes its field adapter mapping, and removes the field's named error when no field with that name remains. Pass the component context to tie this cleanup to the component lifecycle.

See [Working with Fields](./fields.md) for native field state, [Form Controllers](./controllers.md) for controller operations, and [Validation](./validation.md) for validation triggers and errors.