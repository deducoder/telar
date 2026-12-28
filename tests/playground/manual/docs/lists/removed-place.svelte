<script lang="ts">
	import Menu from '../../../../../components/Menu/Menu.svelte';
	import RemovedPlace from '../../../../../components/RemovedPlace/RemovedPlace.svelte';

	// Rows that are removed from their menu: each leaves its place with Deshacer until another of its list is removed, its time is over or the person leaves
	const MORE = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const names = ['Elemento uno', 'Elemento dos', 'Elemento tres', 'Elemento cuatro'];
	let rows = $state([...names]);
	// One place a time in the list
	let gap = $state<string | null>(null);

	function remove(name: string) {
		close();
		gap = name;
	}
	function close() {
		if (!gap) return;
		rows = rows.filter((item) => item !== gap);
		gap = null;
	}
	function reset() {
		gap = null;
		rows = [...names];
	}
</script>

{#snippet more(name: string)}
	<Menu items={[{ value: 'remove', label: 'Quitar', danger: true }]} label="Opciones de {name}" triggerClass="t-iconbtn t-iconbtn--plain" onselect={() => remove(name)}>
		{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={MORE} /></svg>{/snippet}
	</Menu>
{/snippet}
{#snippet row(name: string)}<span class="ph t-img t-img--thumb"></span><span>{name}<small>Detalle breve</small></span>{/snippet}

<div style="display:flex;flex-direction:column;gap:16px">
	<div style="display:flex;flex-direction:column;gap:8px">
		{#each rows as name (name)}
			{#if gap === name}
				<RemovedPlace undoLabel="Deshacer" undoName="Deshacer quitar {name}" removedLabel="Quitado" onundo={() => (gap = null)} onclose={close}>{@render row(name)}</RemovedPlace>
			{:else}
				<div class="t-row">{@render row(name)}{@render more(name)}</div>
			{/if}
		{/each}
	</div>
	<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">
		<button type="button" class="t-btn t-btn--text t-btn--small" onclick={close}>Salir de la pantalla</button>
		<button type="button" class="t-btn t-btn--text t-btn--small" onclick={reset}>Empezar de nuevo</button>
	</div>
</div>
