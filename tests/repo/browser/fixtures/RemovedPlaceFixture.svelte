<script lang="ts">
	// A list of rows and a grid of cards whose items are removed with their own button, leaving their place with Deshacer until
	// another is removed or the place is closed, as when the person leaves the screen
	import RemovedPlace from '../../../../components/RemovedPlace/RemovedPlace.svelte';
	// With undo=keep the product turns Deshacer down, as when the server refuses it, and the place stays
	let { theme = 'light', undo = 'back' }: { theme?: string; undo?: string } = $props();
	const names = ['Elemento uno', 'Elemento dos', 'Elemento tres', 'Elemento cuatro', 'Elemento cinco'];
	let rows = $state([...names]);
	let cards = $state([...names]);
	let gap = $state<{ list: 'rows' | 'cards'; name: string; at: number } | null>(null);

	function remove(list: 'rows' | 'cards', name: string) {
		close();
		const items = list === 'rows' ? rows : cards;
		gap = { list, name, at: items.indexOf(name) };
	}
	function close() {
		if (!gap) return;
		const { list, name } = gap;
		if (list === 'rows') rows = rows.filter((item) => item !== name);
		else cards = cards.filter((item) => item !== name);
		gap = null;
	}
	const slug = (name: string) => name.split(' ')[1];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px">
	<button type="button" id="leave" onclick={close}>Cerrar el hueco</button>
	<div id="rows" style="display:flex;flex-direction:column;gap:8px">
		{#each rows as name (name)}
			{#if gap?.list === 'rows' && gap.name === name}
				<RemovedPlace undoLabel="Deshacer" undoName="Deshacer quitar {name}" removedLabel="Quitado" onundo={() => undo === 'back' && (gap = null)} onclose={close}>
					<span class="ph t-img t-img--thumb"></span><span>{name}<small>Detalle breve</small></span>
				</RemovedPlace>
			{:else}
				<div class="t-row" id="row-{slug(name)}">
					<span class="ph t-img t-img--thumb"></span><span>{name}<small>Detalle breve</small></span>
					<button type="button" class="t-iconbtn t-iconbtn--plain" id="rm-row-{slug(name)}" aria-label="Quitar {name}" onclick={() => remove('rows', name)}>×</button>
				</div>
			{/if}
		{/each}
	</div>
	<div class="t-cardgrid" id="cards">
		{#each cards as name (name)}
			{#if gap?.list === 'cards' && gap.name === name}
				<RemovedPlace shape="card" undoLabel="Deshacer" undoName="Deshacer quitar {name}" removedLabel="Quitado" onundo={() => undo === 'back' && (gap = null)} onclose={close}>
					<span class="t-card-ph"><span class="ph t-img"></span></span><h4>{name}</h4>
				</RemovedPlace>
			{:else}
				<div class="t-card t-card--photo t-card--sell" id="card-{slug(name)}" style="position:relative">
					<span class="t-card-ph"><span class="ph t-img"></span></span><h4>{name}</h4>
					<button type="button" style="position:absolute;top:8px;right:8px" id="rm-card-{slug(name)}" aria-label="Quitar {name}" onclick={() => remove('cards', name)}>×</button>
				</div>
			{/if}
		{/each}
	</div>
	<!-- What is after the lists: a static box that holds a bar fixed to the bottom of the screen -->
	<div id="after"><p id="note">Lo que sigue en la página</p><div id="bar" style="position:fixed;left:0;right:0;bottom:0;height:56px;background:var(--surface-alt)"></div></div>
</div>
