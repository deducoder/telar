<script lang="ts" module>
	export const piece = {
		title: 'QR code',
		board: 'QR code',
		states: [
			'Default',
			'Small',
			'Correction H',
			'With a caption'
		],
		checks: {
			'Default': '.t-qrtile:not(.t-qrtile--small) > .t-qr[role="img"]',
			'Small': '.t-qrtile--small > .t-qr[role="img"]',
			'Correction H': '.t-qr[viewBox="0 0 29 29"]',
			'With a caption': 'figure > .t-qrtile + figcaption'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import QrCode from '../../../components/QrCode/QrCode.svelte';

	const link = { value: 'https://ejemplo.com', label: 'Código QR que abre ejemplo.com' };
</script>

<State name="Default"><QrCode {...link} /></State>
<State name="Small"><QrCode size="small" {...link} /></State>
<State name="Correction H"><QrCode correction="H" {...link} /></State>
<State name="With a caption">
	<figure style="margin:0;display:flex;flex-direction:column;align-items:flex-start;gap:12px">
		<QrCode size="small" value="https://ejemplo.com/evento" label="Código QR que abre la página del evento" />
		<figcaption style="font:400 15px/22px var(--font-text)">Escanéalo para ver el evento</figcaption>
	</figure>
</State>
