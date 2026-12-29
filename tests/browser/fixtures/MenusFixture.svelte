<script lang="ts">
	import Menu from '../../../components/Menu/Menu.svelte';

	// Two menus on a page, the second one lower, that the product opens: one closes the other. Choosing scrolls the page as a product does
	let which = $state('');
	let chosen = $state('');
	const items = Array.from({ length: 8 }, (_, i) => ({ value: `${i + 1}`, label: `Option ${i + 1}` }));
	(window as unknown as { __which: (value: string) => void }).__which = (value) => (which = value);
</script>

<div class="telar">
	<div style="height:310px"></div>
	{#each ['first', 'second'] as id (id)}
		<div style="display:flex;justify-content:flex-end;margin:0 40px 10px">
			<Menu
				label={id}
				triggerClass="t-iconbtn"
				{items}
				bind:open={() => which === id, (open) => (open ? (which = id) : which === id && (which = ''))}
				onselect={(value) => {
					chosen = value;
					window.scrollTo({ top: 900, behavior: 'smooth' });
				}}
			>
				{#snippet trigger()}<span>...</span>{/snippet}
			</Menu>
		</div>
	{/each}
	<output id="chosen">{chosen}</output>
	<div style="height:1600px"></div>
</div>
