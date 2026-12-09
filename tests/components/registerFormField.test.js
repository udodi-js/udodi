import { bindProp, createComponent, registerFormField, render } from "udodi";

/** Flushes the deferred custom-field registration callbacks. */
async function flushRegistration() {
	await Promise.resolve();
	await Promise.resolve();
}

describe("registerFormField", () => {
	it("registers after the parent form binds and syncs controller updates and resets", async () => {
		const validationTriggers = [];
		const Field = createComponent({
			name: "CustomField",
			template: () => `
				<div>
					<button type="button" data-part="trigger"></button>
					<input type="hidden" name="choice" @bind="value">
					<output @text="value"></output>
				</div>
			`,
			onMount(root, ctx) {
				const trigger = root.querySelector("[data-part=trigger]");
				registerFormField(
					trigger,
					{
						name: "choice",
						getController: () => ctx.formController,
						getValue: () => ctx.value,
						setValue: (value, meta) =>
							ctx.onFormValueChange(value, meta),
						validate: (value, validationContext) => {
							validationTriggers.push(validationContext.trigger);
							return value ? true : "Choose an option";
						},
						focusTarget: trigger,
						eventTarget: trigger,
						trigger: "live lazy submit",
					},
					ctx,
				);
			},
		});

		const Form = createComponent({
			name: "CustomFieldForm",
			state: () => ({ value: "", syncSources: [], saves: 0 }),
			methods: {
				onFormValueChange(value, { source }) {
					this.value = value;
					this.syncSources.push(source);
				},
				save() {
					this.saves++;
				},
			},
			template: (ctx) => `
				<form @form="profile" @submit="save">
					${Field({
						value: bindProp(() => ctx.value),
						formController: bindProp(() => ctx.ud.forms.profile),
						onFormValueChange: ctx.onFormValueChange,
					})}
				</form>
			`,
		});

		const host = document.createElement("div");
		document.body.append(host);
		const instance = render(Form(), host);
		await flushRegistration();

		const controller = instance.context.ud.forms.profile;
		const trigger = host.querySelector("[data-part=trigger]");
		expect(controller.getValue("choice")).toBe("");
		expect(controller.getField("choice").initialValue).toBe("");

		host.querySelector("form").dispatchEvent(
			new Event("submit", { bubbles: true, cancelable: true }),
		);
		await flushRegistration();
		expect(controller.errors.choice).toBe("Choose an option");
		expect(document.activeElement).toBe(trigger);
		expect(controller.touched).toBe(true);
		expect(instance.context.saves).toBe(0);

		expect(controller.setValue("choice", "north")).toBe(true);
		await flushRegistration();
		expect(instance.context.value).toBe("north");
		expect(controller.getValue("choice")).toBe("north");
		expect(new FormData(host.querySelector("form")).getAll("choice")).toEqual([
			"north",
		]);
		expect(instance.context.syncSources).toContain("controller");
		expect(validationTriggers).toContain("live");

		trigger.dispatchEvent(new Event("ud:form-blur"));
		await flushRegistration();
		expect(validationTriggers).toContain("lazy");

		expect(controller.resetField("choice")).toBe(true);
		await flushRegistration();
		expect(instance.context.value).toBe("");
		expect(instance.context.syncSources.at(-1)).toBe("reset");
		expect(controller.setValue("choice", "south")).toBe(true);
		controller.reset();
		await flushRegistration();
		expect(instance.context.value).toBe("");
		expect(controller.getValue("choice")).toBe("");
		expect(controller.dirty).toBe(false);
		expect(controller.touched).toBe(false);
		expect(controller.setValue("choice", "south")).toBe(true);
		expect(controller.resetField("choice", { clearField: false })).toBe(true);
		expect(controller.getValue("choice")).toBe("south");
		expect(controller.dirty).toBe(false);

		instance.unmount();
		host.remove();
	});

	it("unregisters custom fields and cancels pending validation on teardown", async () => {
		let validationSignal;
		const Field = createComponent({
			template: () => `<button type="button"></button>`,
			onMount(root, ctx) {
				registerFormField(
					root,
					{
						name: "item",
						getController: () => ctx.formController,
						getValue: () => "x",
						setValue() {},
						validate: async (_value, { signal }) => {
							validationSignal = signal;
							return new Promise(() => {});
						},
						trigger: "live",
					},
					ctx,
				);
			},
		});
		const Form = createComponent({
			template: (ctx) => `
				<form @form="f">
					${Field({
						formController: bindProp(() => ctx.ud.forms.f),
					})}
				</form>
			`,
		});

		const host = document.createElement("div");
		document.body.append(host);
		const instance = render(Form(), host);
		await flushRegistration();

		const button = host.querySelector("button");
		button.dispatchEvent(new Event("input", { bubbles: true }));
		await flushRegistration();
		expect(validationSignal).toBeInstanceOf(AbortSignal);

		instance.unmount();
		await new Promise((resolve) => setTimeout(resolve, 0));
		expect(validationSignal.aborted).toBe(true);
		host.remove();
	});
});
