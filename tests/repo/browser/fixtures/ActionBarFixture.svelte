<script lang="ts">
	let { theme = 'light', lines = '30', mode = '' }: { theme?: string; lines?: string; mode?: string } = $props();
	const rows = $derived(Array.from({ length: Number(lines) }, (_, at) => at + 1));
	let taps = $state(0);
</script>

<div class="telar" data-theme={theme}>
	<!-- A public screen built with the classes only: its one primary fixed at its foot. -->
	<div class="t-screen">
		<div class="t-screen-body">
			<header class="t-pagehead"><h1>Elementos</h1></header>
			<div id="list" style="display:flex;flex-direction:column;gap:8px">
				{#each rows as row (row)}<a class="t-row" href="#{row}">Elemento {row}</a>{/each}
			</div>
		</div>
		<div class="t-actionbar">
			{#if mode === 'disabled'}
				<button id="action" type="button" class="t-btn t-btn--primary t-btn--block" disabled onclick={() => taps++}>Continuar</button>
			{:else}
				<a id="action" class={['t-btn t-btn--primary t-btn--block', mode === 'quiet' && 'is-quiet']} href="#seleccion" onclick={(event) => (event.preventDefault(), taps++)}>Ver selección</a>
			{/if}
		</div>
	</div>
	<output id="taps" hidden>{taps}</output>
</div>
