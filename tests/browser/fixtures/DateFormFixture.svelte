<script lang="ts">
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const limits = { min: '2026-12-10', max: '2026-12-20', invalidText: (why: 'min' | 'max') => (why === 'min' ? 'Desde el 10 de diciembre.' : 'Hasta el 20 de diciembre.') };
	/** What each form sent, and the fields that the browser found wrong: which one, and whether its bubble was stopped. */
	let sent = $state<string[]>([]);
	let refused = $state<string[]>([]);
	let day = $state<string | null>(null);

	function send(event: SubmitEvent) {
		event.preventDefault();
		const form = event.currentTarget as HTMLFormElement;
		sent.push(`${form.id} ${new FormData(form).get('day')}`);
	}
	const listen = (node: HTMLElement) => {
		const hear = (event: Event) => setTimeout(() => refused.push(`${(event.target as HTMLElement).closest('[data-field]')!.getAttribute('data-field')} ${event.defaultPrevented}`));
		node.addEventListener('invalid', hear, true);
		return { destroy: () => node.removeEventListener('invalid', hear, true) };
	};
</script>

<div class="telar" data-theme={theme} use:listen style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:20px">
	<form id="one" onsubmit={send}>
		<div data-field="start-field"><DatePicker id="start" label="Inicio" help="Un día." name="day" value="2026-12-09" {...limits} /></div>
		<div data-field="end-field"><DatePicker id="end" label="Fin" help="Un día." value="2026-12-21" {...limits} /></div>
		<button type="submit">Enviar</button>
	</form>
	<form id="two" onsubmit={send}>
		<DatePicker id="fine" label="Inicio" name="day" value="2026-12-15" {...limits} />
		<button type="submit">Enviar</button>
	</form>
	<form id="three" onsubmit={send}>
		<div data-field="must-field"><DatePicker id="must" label="Inicio" name="day" required bind:value={day} /></div>
		<button type="submit">Enviar</button>
	</form>
	<output id="sent">{sent.join('|')}</output>
	<output id="refused">{refused.join('|')}</output>
</div>
