<script lang="ts" module>
	export const piece = {
		title: 'Code display',
		board: '07b Code display variants',
		states: [
			'Default',
			'Compact',
			'QR only',
			'Card with stamps',
			'Card paused',
			'Card without a code',
			'Small tiles'
		],
		checks: {
			'Default': '.t-code:not(.t-code--compact):not(.t-code--qr):not(.t-code--card) > .t-qrtile + .t-code-v > .val',
			'Compact': '.t-code--compact .t-code-t[role="button"]',
			'QR only': '.t-code--qr > .t-qrtile',
			'Card with stamps': '.t-code--card > .t-stamps[role="img"]',
			'Card paused': '.t-code--card.is-paused',
			'Card without a code': '.t-code--card > .t-stamps[role="img"]:last-child',
			'Small tiles': '.t-qrtile--small + .t-qrtile--small'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CodeDisplay from '../../../../components/CodeDisplay/CodeDisplay.svelte';
	import StampCard from '../../../../components/StampCard/StampCard.svelte';
	import qrcode from 'qrcode-generator';

	/** A QR drawn as CodeDisplay draws it, for the tiles that a grid of many QR shows without their code. */
	function draw(value: string) {
		const code = qrcode(0, 'M');
		code.addData(value);
		code.make();
		const size = code.getModuleCount();
		let d = '';
		for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
		return { size, d };
	}
	const items = ['Elemento 1', 'Elemento 2'].map((name, i) => ({ name, qr: draw(`https://ejemplo.com/elemento/${i + 1}`) }));
</script>

<State name="Default"><CodeDisplay value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" /></State>
<State name="Compact"><CodeDisplay compact value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" /></State>
<State name="QR only"><CodeDisplay qrOnly value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" /></State>
<State name="Card with stamps"><CodeDisplay value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" title="Tu tarjeta" progress="5 de 8" stamps={{ total: 8, earned: 5, label: "5 de 8 sellos" }} /></State>
<State name="Card paused"><CodeDisplay paused value="TELAR-4821" label="Tu código" qrLabel="Código QR" copyLabel="Copiar código" title="Tu tarjeta" progress="Pausada" /></State>
<State name="Card without a code"><StampCard title="Tu tarjeta" progress="5 de 8" stamps={{ total: 8, earned: 5, label: "5 de 8 sellos" }} /></State>
<State name="Small tiles"><div style="display:flex;gap:16px">{#each items as item (item.name)}<div class="t-qrtile t-qrtile--small"><svg class="t-qr" viewBox="0 0 {item.qr.size} {item.qr.size}" shape-rendering="crispEdges" role="img" aria-label="Código QR de {item.name}"><g style="fill:var(--tinta)"><path d={item.qr.d} /></g></svg></div>{/each}</div></State>
