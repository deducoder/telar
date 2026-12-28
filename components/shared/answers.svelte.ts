import { firstWrong, isWriting, onForm, onTry } from './form';
import { onLeft } from './leave';

interface Asked {
	/** The field of the browser, which its form sends. */
	readonly input: HTMLInputElement | HTMLSelectElement | undefined;
	/** What the person reaches: the field of the browser, or what takes its place. */
	readonly control: HTMLInputElement | HTMLSelectElement | HTMLButtonElement | undefined;
	readonly empty: boolean;
	/** The product says that the form was sent. */
	readonly submitted: boolean;
	/** What is wrong, in the words of the product. */
	readonly error: string | undefined;
	/** The person is still writing: what the field cannot take keeps its form, and is not said yet. */
	readonly writing?: boolean;
	/** What the browser says that is missing goes under the field, though the field is the one of the browser. */
	readonly inPlace?: boolean;
	/** What the field cannot take of what it has: what it says of it, nothing when it only draws its border, and what the browser hears. It wins over `error`. */
	readonly problem: { said: string | undefined; refused: string } | undefined;
}

/** How a picker answers, as Field does: what is wrong shows after leaving it or when its form is sent, and its form is not sent with what it cannot take. */
export function answers(asked: Asked) {
	/** The field was left, or its form was sent. */
	let left = $state(false);
	/** It was off at that moment, also for the group it is in: nobody could correct it. */
	let off = $state(false);
	function check() {
		left = true;
		off = !!asked.input?.matches(':disabled');
	}
	/** What the browser says of a required field that is empty: its bubble would point to a field that is not seen. */
	let missing = $state<string>();
	const said = $derived(!asked.writing && (asked.submitted || (left && !off)) ? asked.problem : undefined);
	const wrong = $derived(said ? said.said || true : left || asked.submitted ? asked.error || (asked.empty ? missing : undefined) : undefined);

	// Its form is not sent with what it cannot take
	$effect(() => {
		if (!asked.input || !asked.problem) return;
		const refused = asked.input;
		refused.setCustomValidity(asked.problem.refused);
		return () => refused.setCustomValidity('');
	});

	let tries: ReturnType<typeof onTry> | undefined;
	$effect(() => {
		if (!asked.input) return;
		const mine = (tries = onTry(asked.input, () => {}));
		return () => mine.stop();
	});

	/** Its form cannot be sent for this field: it says why in its place, as Field does. The product can also be only asking, while the person writes in another one. */
	function refuse(event: Event) {
		const { input } = asked;
		if (!input) return;
		const tried = !!tries?.now();
		const writing = isWriting(input);
		if (tried || !writing || !input.matches(':focus')) check();
		// The field of the device says on its own that it is empty
		if (!asked.problem && asked.control === input && !asked.inPlace) return;
		event.preventDefault();
		if (writing && !tried) return;
		if (!asked.problem) missing = input.validationMessage;
		const go = () => asked.input && firstWrong(asked.input) && asked.control?.focus();
		go();
		// The browser goes afterwards to the first field that did not stop its bubble, even if it comes later
		setTimeout(go);
	}

	/** Leaving the field says what is wrong, once nobody is pressing. */
	let leaving: ReturnType<typeof onLeft> | undefined;
	$effect(() => {
		if (!asked.control) return;
		const mine = (leaving = onLeft(asked.control, check));
		return () => mine.stop();
	});

	/** Nobody has touched it yet. */
	function fresh() {
		leaving?.forget();
		left = false;
		missing = undefined;
	}
	$effect(() => onForm(asked.input, { sent: check, reset: fresh }));

	return {
		/** What it says under it; `true` only draws its border. */
		get wrong() {
			return wrong;
		},
		/** The focus left the field and its panel. */
		left: () => leaving?.left(),
		fresh,
		refuse,
		/** What is wrong shows now, without leaving the field. */
		check
	};
}
