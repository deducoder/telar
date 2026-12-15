<script lang="ts">
	import Stepper from '../../../../components/Stepper/Stepper.svelte';

	// A field stepper with a name in a form: what the form sends is written under it, and how many times it was sent.
	let { theme = 'light' }: { theme?: string } = $props();
	let value = $state(3);
	let sent = $state('');
	let times = $state(0);

	function submit(event: SubmitEvent) {
		event.preventDefault();
		sent = String(new FormData(event.currentTarget as HTMLFormElement).get('amount'));
		times += 1;
	}
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<form onsubmit={submit}>
		<Stepper bind:value variant="field" name="amount" min={1} max={10} label="Cantidad" rangeText="De 1 a 10." decreaseLabel="Menos" increaseLabel="Más" />
		<button type="submit" class="t-btn">Enviar</button>
	</form>
	<output id="sent">{sent}</output>
	<output id="times">{times}</output>
</div>
