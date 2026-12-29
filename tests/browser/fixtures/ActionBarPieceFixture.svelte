<script lang="ts">
	import ActionBar from '../../../components/ActionBar/ActionBar.svelte';

	/**
	 * A list where what is chosen opens the bar. `names` are the actions, with `!` before one that does not apply; `Eliminar` takes what is
	 * chosen out of the list and `Quitar` only stops choosing it. The other ones are heard and change nothing.
	 */
	let { theme = 'light', names = 'Exportar,Archivar,Eliminar', lines = '30', chosen = '', label = 'Con lo elegido', more = 'Más' }: { theme?: string; names?: string; lines?: string; chosen?: string; label?: string; more?: string } = $props();

	const ICON = 'm480-240 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160ZM200-640v440h560v-440H200Zm0 520q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T250-840h460q18 0 34.5 7.5T772-811l50 61q9 11 13.5 24t4.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Z';
	// svelte-ignore state_referenced_locally
	let rows = $state(Array.from({ length: Number(lines) }, (_, at) => at + 1));
	// svelte-ignore state_referenced_locally
	let picked = $state(chosen ? chosen.split(',').map(Number) : []);
	let heard = $state<string[]>([]);

	function act(name: string) {
		heard.push(name);
		if (name === 'Eliminar') rows = rows.filter((row) => !picked.includes(row));
		if (name === 'Eliminar' || name === 'Quitar') picked = [];
	}
	const actions = $derived(names.split(',').map((name) => ({ label: name.replace('!', ''), icon: ICON, disabled: name.startsWith('!'), onclick: () => act(name.replace('!', '')) })));
</script>

<div class="telar" data-theme={theme} data-heard={heard.join()}>
	<div id="list" style="padding:16px;display:flex;flex-direction:column;gap:8px">
		{#each rows as row (row)}<label class="t-row"><input type="checkbox" class="t-check" value={row} bind:group={picked} aria-label="Elemento {row}" /><span>Elemento {row}</span></label>{/each}
	</div>
	<ActionBar {actions} {label} moreLabel={more || undefined} open={picked.length > 0} />
</div>
