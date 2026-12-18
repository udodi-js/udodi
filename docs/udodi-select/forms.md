---
title: Udodi Forms
description: Register Udodi Select as a validated Udodi form field and synchronize value changes, resets, and native FormData.
---

# Udodi Forms

Udodi Select can register as a component-backed field in a form created with `@form`. This connects its selected value to validation, form controller operations, submit validation, and focus on validation failure.

Use Udodi **1.2.0 or a compatible newer 1.x release**, which provides the public `registerFormField()` API and `registerField()` on the form controller.

## Build a form with a select

```js
import { bindProp, createComponent, html, render } from "udodi";
import { UdodiSelect } from "udodi-select";

const BookingForm = createComponent({
  name: "BookingForm",

  state() {
    return {
      destinations: [
        { value: "lagos", label: "Lagos" },
        { value: "abuja", label: "Abuja" },
      ],
      destination: "",
      submitted: false,
    };
  },

  methods: {
    validateDestination(value) {
      return value ? true : "Choose a destination";
    },

    selectDestination(value) {
      this.destination = value;
    },

    syncDestination(value, { source }) {
      // Keep controlled state in step with controller writes and resets.
      this.destination = value;
      console.log(`Destination synced from ${source}`);
    },

    save() {
      this.submitted = true;
    },

    resetDestination() {
      this.ud.forms.booking.resetField("destination");
    },
  },

  template: (ctx) => html`
    <form @form="booking" @submit="save">
      <span>Destination</span>
      ${UdodiSelect({
        id: "destination",
        ariaLabel: "Destination",
        name: "destination",
        options: bindProp(() => ctx.destinations),
        value: bindProp(() => ctx.destination),
        formController: bindProp(() => ctx.ud.forms.booking),
        invalid: bindProp(() => Boolean(ctx.ud.forms.booking?.errors.destination)),
        required: true,
        validate: ctx.validateDestination,
        trigger: "live lazy submit",
        onChange: ctx.selectDestination,
        onFormValueChange: ctx.syncDestination,
      })}

      <p @text="ud.forms.booking.errors.destination"></p>
      <button type="submit">Continue</button>
      <button type="button" @on="click=resetDestination">
        Reset destination
      </button>
    </form>
  `,
});

render(BookingForm(), "#app");
```

The select registers after mount using the live controller binding. Registration is deferred so the parent's `@form` directive can create `ud.forms.booking` first. The select's visible trigger is the focus target used after a failed submit.

## Value ownership and callbacks

The example uses controlled state. Its callbacks have separate responsibilities:

| Callback | Called when | Responsibility |
| --- | --- | --- |
| `onChange(value, option)` | A user selects, removes, or clears a value | Apply user intent to application state. |
| `onFormValueChange(value, { source })` | The form controller changes or resets the field | Synchronize controlled state with `setValue()`, `resetField()`, or `reset()`. |
| `validate(value, context)` | A configured validation trigger occurs | Return `true`, an error string, or a promise for either. |

Controller changes do not call `onChange`. This distinction prevents a reset or server/controller update from being treated as a user selection. `source` is either `"controller"` or `"reset"`.

If you use an uncontrolled select, the component owns the value. For controlled usage, `onFormValueChange` must update the same state used by the `value` binding.

## Validation

Provide `validate(value, context)` to apply your application's rules. The context includes the trigger name, focus element, initiating event when available, and an `AbortSignal` for cancelling asynchronous validation.

When `required: true` is set without a `validate` callback, the select uses a built-in empty-value check. A custom `validate` callback takes precedence over that built-in check.

`trigger` accepts `live`, `lazy`, and `submit`, alone or as a space-separated combination. For example, `"live lazy submit"` validates as the value changes, on blur, and during form submission. See Udodi's [Validation guide](../forms/validation.md) for how those triggers behave.

Bind `invalid` to the named field error so the select can reflect the state in its trigger ARIA attribute and root `data-invalid` value:

```js
invalid: bindProp(() => Boolean(ctx.ud.forms.booking?.errors.destination))
```

## Native form submission

When `name` is set, the component renders one hidden successful input per selected primitive value. A single selection creates one field entry. Multiple selection creates repeated entries with the same name, so read them using `FormData.getAll()`:

```js
const values = new FormData(formElement).getAll("destination");
```

A cleared selection contributes no entry. A disabled select is omitted from submission. Udodi's `@submit` pipeline separately validates the registered component field before calling the submit method.

## Reset and controller operations

Udodi controller methods address the field by its `name`:

```js
ctx.ud.forms.booking.setValue("destination", "lagos");
ctx.ud.forms.booking.resetField("destination");
ctx.ud.forms.booking.reset();
```

In controlled mode these operations reach `onFormValueChange`, which should update the parent value. They do not invoke the user-selection `onChange` callback.

For the lower-level adapter contract, see [Registering Component-Backed Fields](../forms/register-form-field.md).
