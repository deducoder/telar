<script lang="ts">
	import EditableList from '../../../../components/EditableList/EditableList.svelte';

	let { theme = 'light', panel = '328', count = '3', nameOnly = '', errorOn = '', headers = '' }: { theme?: string; panel?: string; count?: string; nameOnly?: string; errorOn?: string; headers?: string } = $props();
	const w = window as unknown as { __rows: string[] };
	let rows = $state(Array.from({ length: Number(count) }, (_, i) => ({ id: `r${i + 1}`, name: `Option ${i + 1}`, amount: String(i * 10), ...(errorOn === `r${i + 1}` ? { error: { field: 'name' as const, text: 'That name is taken' } } : {}) })));
	w.__rows = rows.map((row) => row.id);
	let shown = $state(true);
	(window as unknown as { __hide: () => void }).__hide = () => (shown = false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<section class="t-section" style="width:{panel}px">
		<h4>Answers</h4>
		{#if shown}
		<EditableList
			bind:rows
			nameLabel="Name"
			amountLabel={nameOnly ? undefined : "Adds to the price"}
			moveLabel="Move"
			removeLabel="Remove"
			addLabel="Add answer"
			prefix={nameOnly ? undefined : "+$"}
			help="Up to 12."
			headers={!!headers}
			announce={(row, position, total) => `${row.name}, ${position} of ${total}`}
			onreorder={(next) => (w.__rows = next.map((row) => row.id))}
		/>
	{/if}
	</section>
</div>
