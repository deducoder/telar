<script lang="ts">
	import Field from '../../../components/Field/Field.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const said = { format: 'Escribe una cantidad, como 1,250.00.', decimals: 'Usa hasta 2 decimales.', min: 'Lo menos es 10.', max: 'Lo más es 5,000.' };
	const invalidText = (why: keyof typeof said) => said[why];
	/** What each form sent, and the fields that the browser found wrong: which one, and whether its bubble was stopped. */
	let sent = $state<string[]>([]);
	let refused = $state<string[]>([]);
	let off = $state(false);

	function send(event: SubmitEvent) {
		event.preventDefault();
		const form = event.currentTarget as HTMLFormElement;
		sent.push(`${form.id} ${new FormData(form, event.submitter).get('amount')}`);
	}
	/** A product that asks while the person writes, as to turn its button on. */
	const ask = (event: Event) => (event.currentTarget as HTMLInputElement).form!.checkValidity();
	/** The bubble is of the browser unless someone stopped it while the event was heard. */
	const listen = (node: HTMLElement) => {
		const hear = (event: Event) => setTimeout(() => refused.push(`${(event.target as HTMLInputElement).id} ${event.defaultPrevented}`));
		node.addEventListener('invalid', hear, true);
		return { destroy: () => node.removeEventListener('invalid', hear, true) };
	};
</script>

<!-- Forms of a product with fields of a number. Their help keeps the place of the error, so a button does not move while it is pressed -->
<div class="telar" data-theme={theme} use:listen style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:20px">
	<form id="one" onsubmit={send}>
		<Field id="amount" label="Monto" help="Con números." type="money" name="amount" min={10} max={5000} {invalidText} />
		<Field id="key" label="Contraseña" type="password" value="mural" />
		<button type="submit">Enviar</button>
		<button type="button" id="own" onclick={(event) => event.currentTarget.form!.requestSubmit()}>Guardar</button>
		<button type="submit" formnovalidate id="draft">Guardar borrador</button>
	</form>
	<form id="two" onsubmit={send}>
		<Field id="first" label="Desde" help="Con números." type="number" {invalidText} />
		<Field id="second" label="Hasta" help="Con números." type="number" />
		<label>Nota <input id="note" required value="Mesa" /></label>
		<button type="submit">Enviar</button>
	</form>
	<form id="three" novalidate onsubmit={send}>
		<Field id="free" label="Monto" help="Con números." type="money" name="amount" {invalidText} />
		<button type="submit">Enviar</button>
	</form>
	<form id="four" onsubmit={send}>
		<Field id="still" label="Monto" type="money" name="amount" min={10} value={5} disabled={off} readonly={!off} />
		<Field id="named" label="Nombre" error="Ese nombre ya existe." />
		<button type="submit">Enviar</button>
	</form>
	<form id="must" onsubmit={send}><Field id="needed" label="Monto" help="Con números." type="money" name="amount" required /><button type="submit">Enviar</button></form>
	<form id="name" onsubmit={send}><Field id="called" label="Nombre" help="El tuyo." name="amount" required /><button type="submit">Enviar</button></form>
	<form id="live" onsubmit={send}>
		<input id="other" aria-label="Nota" oninput={ask} />
		<Field id="typed" label="Personas" help="Con números." type="number" min={10} max={50} {invalidText} oninput={ask} />
		<button type="submit">Enviar</button>
	</form>
	<button type="button" id="off" onclick={() => (off = true)}>Deshabilitar</button>
	<output id="sent">{sent.join('|')}</output>
	<output id="refused">{refused.join('|')}</output>
</div>
