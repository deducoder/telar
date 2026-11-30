<script lang="ts" module>
	export const piece = {
		title: 'Code display',
		board: '07b Code display variants',
		states: [
			'Default',
			'Compact',
			'QR only',
			'Card with stamps',
			'Card paused'
		],
		checks: {
			'Default': '.t-code:not(.t-code--compact):not(.t-code--qr):not(.t-code--card) > .t-qrtile + .t-code-v > .val',
			'Compact': '.t-code--compact .t-code-t[role="button"]',
			'QR only': '.t-code--qr > .t-qrtile',
			'Card with stamps': '.t-code--card > .t-stamps[role="img"]',
			'Card paused': '.t-code--card.is-paused'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CodeDisplay from '../../../../components/CodeDisplay/CodeDisplay.svelte';
</script>

<State name="Default"><CodeDisplay value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" /></State>
<State name="Compact"><CodeDisplay compact value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" /></State>
<State name="QR only"><CodeDisplay qrOnly value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" /></State>
<State name="Card with stamps"><CodeDisplay value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" title="Tu tarjeta" progress="5 de 8" stamps={{ total: 8, earned: 5, label: "5 de 8 sellos" }} /></State>
<State name="Card paused"><CodeDisplay paused value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" title="Tu tarjeta" progress="Pausada" /></State>
