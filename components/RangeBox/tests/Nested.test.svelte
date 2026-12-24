<script lang="ts">
	import Field from '../../Field/Field.svelte';
	import FieldFrame from '../../FieldFrame/FieldFrame.svelte';
	import RangeBox from '../RangeBox.svelte';

	/** The piece of a box that opens something with a field of its own, as a panel would. */
	let { ontell, wrong }: { ontell: (error: string | boolean | undefined) => void; wrong: boolean } = $props();
</script>

<RangeBox describedby="range-says" {wrong} {ontell} onleft={() => {}}>
	<FieldFrame label="Desde" for="mine">
		{#snippet children({ answer, describedby })}
			<input id="mine" aria-invalid={answer === 'error'} aria-describedby={describedby} />
			<div id="panel"><Field label="Otro" help="De otra cosa." type="number" value={30} max={20} submitted invalidText={() => 'Hasta 20.'} /></div>
		{/snippet}
	</FieldFrame>
</RangeBox>
