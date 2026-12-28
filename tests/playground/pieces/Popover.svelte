<script lang="ts" module>
	export const piece = {
		title: 'Popover',
		board: 'Popover',
		states: [
			'With settings',
			'With a head and a foot',
			'At the top and at the start',
			'From a row'
		],
		checks: {
			'With settings': '.t-popover[role="dialog"] .t-popover-body > .t-line + .t-line',
			'With a head and a foot': '.t-popover-head + .t-popover-body + .t-popover-foot',
			'At the top and at the start': '.t-popover-body > p',
			'From a row': '.t-popover-row > button.t-dl-row[aria-haspopup="dialog"]'
		},
		opens: {
			'With settings': 'button[aria-haspopup]',
			'With a head and a foot': 'button[aria-haspopup]',
			'At the top and at the start': 'button[aria-haspopup]',
			'From a row': 'button[aria-haspopup]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import Popover from '../../../components/Popover/Popover.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	let mail = $state(true);
	let sms = $state(false);
	let open = $state(false);
	let name = $state('Lista de enero');
</script>

<State name="With settings"><Popover label="Avisos" triggerClass="t-btn t-btn--secondary">{#snippet trigger()}Avisos{/snippet}<Switch label="Correo" bind:checked={mail} /><Switch label="Mensaje" bind:checked={sms} /></Popover></State>
<State name="With a head and a foot">
	<Popover label="Cambiar nombre" triggerClass="t-btn t-btn--secondary" bind:open>
		{#snippet trigger()}Cambiar nombre{/snippet}
		{#snippet header()}<h3>Cambiar nombre</h3><IconButton label="Cerrar" variant="text" onclick={() => (open = false)}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg></IconButton>{/snippet}
		<input class="t-input" aria-label="Nombre" bind:value={name} />
		{#snippet footer()}<div class="t-decide"><button type="button" class="t-btn t-btn--primary" onclick={() => (open = false)}>Guardar</button></div>{/snippet}
	</Popover>
</State>
<State name="At the top and at the start"><Popover label="Más información" triggerClass="t-btn t-btn--text" side="top" align="start">{#snippet trigger()}Más información{/snippet}<p>Se guarda en este dispositivo. Puedes borrarlo cuando quieras.</p></Popover></State>
<State name="From a row">
	<div class="t-dl">
		<Popover label="Desglose del total" triggerClass="t-dl-row">
			{#snippet trigger()}Total<span class="v">$540</span>{/snippet}
			<dl><dt>Primera parte</dt><dd>$480</dd><dt>Segunda parte</dt><dd>$60</dd><dt class="is-total">Total</dt><dd class="is-total">$540</dd></dl>
		</Popover>
	</div>
</State>
