<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';
	import QrCode from '../../../../../components/QrCode/QrCode.svelte';
	import { docs } from '../qr-code';

	let text = $state<string | null>('https://ejemplo.com');
	let correction = $state<'L' | 'M' | 'Q' | 'H'>('M');
	let size = $state<'normal' | 'small'>('normal');

	const most = $derived.by(() => {
		// Only of the manual, so the code of the example does not show it: the letters a QR holds, read from the table of «Long texts»
		const table = docs.sections.find((one) => one.id === 'long-texts')!.blocks.find((block) => block.type === 'table');
		return parseInt(table!.rows.find(([level]) => level === correction)![size === 'small' ? 2 : 1]);
	});
	$effect(() => {
		// Counted in the bytes of UTF-8, as the QR does, and by whole characters
		let room = most;
		const letters = [...(text ?? '')];
		const over = letters.findIndex((letter) => (room -= new TextEncoder().encode(letter).length) < 0);
		if (over >= 0) text = letters.slice(0, over).join('');
	});
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<QrCode value={text ?? ''} label="Código QR de lo que escribiste" {correction} {size} />
	<Field label="Texto o enlace" help="El QR cambia mientras escribes. Escanéalo con tu teléfono." bind:value={text} />
	<div class="t-field">
		<span class="t-label">Corrección</span>
		<OptionGroup label="Corrección" bind:value={correction} options={['L', 'M', 'Q', 'H'].map((value) => ({ value, label: value }))} />
	</div>
	<div class="t-field">
		<span class="t-label">Tamaño</span>
		<OptionGroup label="Tamaño" bind:value={size} options={[{ value: 'normal', label: 'Normal' }, { value: 'small', label: 'Chico' }]} />
	</div>
</div>
