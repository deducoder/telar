<script lang="ts">
	import RangeField from '../../../components/RangeField/RangeField.svelte';

	/** Numbers come in the address as `number:12`. */
	const read = (text?: string) => (text?.startsWith('number:') ? Number(text.slice(7)) : text || undefined);
	let { theme = 'light', type = 'number', start, end, min, max, step, wide = '440', top = '0', left = '0', help = 'La ayuda del periodo.', optional, off, required, invalid, submitted }: Record<string, string | undefined> = $props();
	const texts: Record<string, [string, string, string, string]> = {
		quantity: ['Personas por grupo', 'Mínimo', 'Máximo', 'El mínimo no puede pasar del máximo.'],
		number: ['Habitantes', 'Desde', 'Hasta', 'El final no puede ser menor que el inicio.'],
		money: ['Precio', 'Desde', 'Hasta', 'El final no puede ser menor que el inicio.'],
		percent: ['Descuento', 'Desde', 'Hasta', 'El final no puede ser menor que el inicio.'],
		date: ['Vigencia', 'Inicio', 'Fin', 'El fin no puede ir antes del inicio.'],
		time: ['Turno de la mañana', 'Desde', 'Hasta', 'La hora final no puede ir antes de la inicial.']
	};
	const [label, startLabel, endLabel, error] = $derived(texts[type!]);
	// svelte-ignore state_referenced_locally
	let ends = $state({ start: read(start), end: read(end) });
	/** What the form was sent with. */
	let sent = $state('');
</script>

<!-- A period of a product, `top` under the start of the page and `left` from its side, with something after it -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<form style="width:{wide}px;max-width:100%;margin:{top}px 0 0 {left}px" onsubmit={(event) => {
		event.preventDefault();
		sent = JSON.stringify([...new FormData(event.currentTarget)]);
	}}>
		<RangeField type={type as 'money'} bind:start={ends.start as number} bind:end={ends.end as number} min={read(min) as number} max={read(max) as number} {...step && { step: Number(step) }} {label} {startLabel} {endLabel} separator="a" {error} {help} {optional} {invalid} disabled={!!off} required={!!required} submitted={!!submitted} startName="start" endName="end" invalidText={(why: string) => (why === 'format' || why === 'min' || why === 'max' ? 'Escribe un número del 1 al 20.' : 'Revisa este dato.')} {...type === 'quantity' && { decreaseLabel: 'Menos', increaseLabel: 'Más' }} />
		<p id="after">Lo que sigue</p>
		<button id="next" type="button">Seguir</button>
		<output id="value">{ends.start} {ends.end}</output>
		<button id="send">Enviar</button>
		<output id="sent">{sent}</output>
	</form>
</div>
