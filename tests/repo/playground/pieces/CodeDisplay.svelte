<script lang="ts" module>
	export const piece = {
		title: 'Code display',
		board: '03 Fields',
		states: [
			'Normal',
			'Compacto',
			'Solo QR',
			'Tarjeta con sellos',
			'Tarjeta en pausa'
		],
		checks: {
			'Normal': '.t-code:not(.t-code--compact):not(.t-code--qr):not(.t-code--card) > .t-qrtile + .t-code-v > .val',
			'Compacto': '.t-code--compact .t-code-t[role="button"]',
			'Solo QR': '.t-code--qr > .t-qrtile',
			'Tarjeta con sellos': '.t-code--card > .t-stamps[role="img"]',
			'Tarjeta en pausa': '.t-code--card.is-paused'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CodeDisplay from '../../../../components/CodeDisplay.svelte';
</script>

<State name="Normal"><CodeDisplay value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" /></State>
<State name="Compacto"><CodeDisplay compact value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" /></State>
<State name="Solo QR"><CodeDisplay qrOnly value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" /></State>
<State name="Tarjeta con sellos"><CodeDisplay value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" title="Tarjeta de lealtad" progress="5 de 8" stamps={{ total: 8, earned: 5, label: "5 de 8 sellos" }} /></State>
<State name="Tarjeta en pausa"><CodeDisplay paused value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" title="Tarjeta de lealtad" progress="Pausada" /></State>
