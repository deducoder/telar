<script lang="ts" module>
	export const piece = {
		title: 'Sheet',
		board: '05 Surfaces',
		states: [
			'Half sheet',
			'Full screen',
			'With subtitle'
		],
		checks: {
			'Half sheet': '.t-sheet',
			'Full screen': '.t-sheet input.t-input',
			'With subtitle': '.t-sheet'
		},
		opens: {
			'Half sheet': 'button',
			'Full screen': 'button',
			'With subtitle': 'button'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Sheet from '../../../../components/Sheet.svelte';
	let s1 = $state(false);
	let s2 = $state(false);
	let s3 = $state(false);
</script>

<State name="Half sheet"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s1 = true)}>Abrir hoja</button><Sheet bind:open={s1} title="Horario" closeLabel="Cerrar"><p class="t-help">Elige los días y las horas de atención.</p></Sheet></State>
<State name="Full screen"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s2 = true)}>Abrir hoja</button><Sheet bind:open={s2} size="full" title="Nuevo producto" closeLabel="Cerrar"><div class="t-field"><label class="t-label" for="sh-n">Nombre</label><input id="sh-n" class="t-input" /></div></Sheet></State>
<State name="With subtitle"><button type="button" class="t-btn t-btn--secondary" onclick={() => (s3 = true)}>Abrir hoja</button><Sheet bind:open={s3} title="Envío" subtitle="Paso 2 de 3" closeLabel="Cerrar"><p class="t-help">Elige cómo recibirán su pedido.</p></Sheet></State>
