<script lang="ts">
	import Figures from '../../../components/Figures/Figures.svelte';

	// `width` is the one of the place the figures are in, not the one of the window; `hidden` draws them where they are not seen yet
	let { theme = 'light', width = '358', hidden = '' }: { theme?: string; width?: string; hidden?: string } = $props();

	const long = '$1,250,000.00';
	const short = ['Efectivo', 'Tarjeta', 'Por cobrar', 'Total'];
	const amounts = ['$96,320.50', '$28,450.00', '$14,800.00', '3'];
	const of = (values: string[], names = short, changes: (string | undefined)[] = []) => values.map((value, i) => ({ label: names[i], value, change: changes[i] }));
	const four = (value: string) => of([value, value, value, value]);

	const lists = $state({
		short: of(['1,204', '86', '52', '3']),
		long: four(long),
		one: of([long, '1,204', '86', '3']),
		three: of([long, '1,204', '86']),
		names: of(amounts, ['Efectivo', 'Tarjeta', 'Transferencia', 'Cancelaciones']),
		changes: of(amounts, short, [undefined, undefined, undefined, '2 cancelaciones menos']),
		digits: four('123456789'),
		currency: four('MXN 128,450'),
		letters: four('MMMMMMMMMM')
	});
</script>

<!-- The product changes the values while the page is open -->
<button type="button" id="grow" onclick={() => lists.short.forEach((one) => (one.value = long))}>Alargar</button>
<div id="place" class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;box-sizing:content-box;width:{width}px;display:{hidden ? 'none' : 'flex'};flex-direction:column;gap:24px">
	{#each Object.entries(lists) as [id, items] (id)}
		<div {id}><Figures label={id === 'long' ? 'Cantidades del mes' : undefined} {items} /></div>
	{/each}
</div>
