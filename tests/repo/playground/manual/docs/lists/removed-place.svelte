<script lang="ts">
	import Menu from '../../../../../../components/Menu/Menu.svelte';
	import RemovedPlace from '../../../../../../components/RemovedPlace/RemovedPlace.svelte';

	// Rows and cards that are removed from their menu: each leaves its place with Deshacer until another of its list is removed, its time is over or the person leaves
	const MORE = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const names = ['Elemento uno', 'Elemento dos', 'Elemento tres', 'Elemento cuatro'];
	const prices: Record<string, string> = { 'Elemento uno': '$85', 'Elemento dos': '$120', 'Elemento tres': '$18', 'Elemento cuatro': '$60' };
	let rows = $state([...names]);
	let cards = $state([...names]);
	// One place a time in each list: removing from one list does not close the place of the other
	let gaps = $state<{ rows: string | null; cards: string | null }>({ rows: null, cards: null });

	function remove(list: 'rows' | 'cards', name: string) {
		close(list);
		gaps[list] = name;
	}
	function close(list: 'rows' | 'cards') {
		const name = gaps[list];
		if (!name) return;
		if (list === 'rows') rows = rows.filter((item) => item !== name);
		else cards = cards.filter((item) => item !== name);
		gaps[list] = null;
	}
	function leave() {
		close('rows');
		close('cards');
	}
	function reset() {
		gaps = { rows: null, cards: null };
		rows = [...names];
		cards = [...names];
	}
	const removed = (list: 'rows' | 'cards', name: string) => gaps[list] === name;
</script>

{#snippet more(list: 'rows' | 'cards', name: string)}
	<Menu items={[{ value: 'remove', label: 'Quitar', danger: true }]} label="Opciones de {name}" triggerClass="t-iconbtn t-iconbtn--plain" onselect={() => remove(list, name)}>
		{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={MORE} /></svg>{/snippet}
	</Menu>
{/snippet}
{#snippet row(name: string)}<span class="ph t-img t-img--thumb"></span><span>{name}<small>Detalle breve</small></span>{/snippet}
{#snippet card(name: string)}<span class="t-card-ph"><span class="ph t-img"></span></span><h4>{name}</h4><div class="t-card-foot-sell"><span class="t-card-price"><b>{prices[name]}</b></span></div>{/snippet}

<div style="display:flex;flex-direction:column;gap:16px">
	<div style="display:flex;flex-direction:column;gap:8px">
		{#each rows as name (name)}
			{#if removed('rows', name)}
				<RemovedPlace undoLabel="Deshacer" undoName="Deshacer quitar {name}" removedLabel="Quitado" onundo={() => (gaps.rows = null)} onclose={() => close('rows')}>{@render row(name)}</RemovedPlace>
			{:else}
				<div class="t-row">{@render row(name)}{@render more('rows', name)}</div>
			{/if}
		{/each}
	</div>
	<div class="t-cardgrid">
		{#each cards as name (name)}
			{#if removed('cards', name)}
				<RemovedPlace shape="card" undoLabel="Deshacer" undoName="Deshacer quitar {name}" removedLabel="Quitado" onundo={() => (gaps.cards = null)} onclose={() => close('cards')}>{@render card(name)}</RemovedPlace>
			{:else}
				<div class="t-card t-card--photo t-card--sell" style="position:relative">{@render card(name)}<span style="position:absolute;top:8px;right:8px">{@render more('cards', name)}</span></div>
			{/if}
		{/each}
	</div>
	<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">
		<button type="button" class="t-btn t-btn--text t-btn--small" onclick={leave}>Salir de la pantalla</button>
		<button type="button" class="t-btn t-btn--text t-btn--small" onclick={reset}>Empezar de nuevo</button>
	</div>
</div>
