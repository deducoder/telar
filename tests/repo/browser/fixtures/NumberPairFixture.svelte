<script lang="ts">
	import NumberPair from '../../../../components/NumberPair/NumberPair.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let first = $state(3);
	let second = $state(2);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px">
	<NumberPair bind:first bind:second firstLabel="Lleva" secondLabel="Paga" decreaseLabel="Menos" increaseLabel="Más" help="Paga {second} de cada {first}." />
</div>
