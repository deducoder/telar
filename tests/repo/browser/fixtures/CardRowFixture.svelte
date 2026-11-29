<script lang="ts">
	import CardRow from '../../../../components/CardRow/CardRow.svelte';

	let { theme = 'light', count = '4' }: { theme?: string; count?: string } = $props();
	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const cards = $derived(Array.from({ length: Number(count) }, (_, i) => i + 1));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px 0">
	<div id="screen" style="padding:0 16px;display:flex;flex-direction:column;gap:16px">
		<h5 id="head" style="margin:0">Destacados</h5>
		<CardRow label="Destacados">
			{#each cards as n (n)}
				<div class="t-card t-card--photo t-card--sell t-card--feature" id={`c${n}`}><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento destacado {n}</h4><p class="t-card-desc">Descripción breve del elemento</p><div class="t-card-foot-sell"><span class="t-card-price"><b>${40 + n}</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button></div></div>
			{/each}
		</CardRow>
	</div>
</div>
