<script lang="ts">
	import CardRow from '../../../../components/CardRow/CardRow.svelte';

	let { theme = 'light', count = '4', small = '' }: { theme?: string; count?: string; small?: string } = $props();
	// With `small` the row holds small selling cards: odd ones with a photo, even ones without, each with its name and price and no add button
	const IMG = 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm40-80h480L570-480 450-320l-90-120-120 160Zm-40 80v-560 560Z';
	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const cards = $derived(Array.from({ length: Number(count) }, (_, i) => i + 1));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px 0">
	<div id="screen" style="padding:0 16px;display:flex;flex-direction:column;gap:16px">
		<h5 id="head" style="margin:0">Destacados</h5>
		{#if small}
			<CardRow label="De la misma sección" small>
				{#each cards as n (n)}
					<div class="t-card t-card--photo t-card--sell" id={`c${n}`}><a class="t-card-ph" href={`#p${n}`}><span class={['ph', 't-img', n % 2 === 0 && 't-img--empty']}>{#if n % 2 === 0}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMG} /></svg>{/if}</span></a><h4><a href={`#p${n}`}>{n === 1 ? 'Elemento con un nombre largo que no cabe en dos líneas' : `Elemento ${n}`}</a></h4><div class="t-card-foot-sell"><span class="t-card-price"><b>${12 + n}</b></span></div></div>
				{/each}
			</CardRow>
		{:else}
		<CardRow label="Destacados">
			{#each cards as n (n)}
				<div class="t-card t-card--photo t-card--sell t-card--feature" id={`c${n}`}><span class="t-card-ph"><span class="ph t-img"></span></span><h4>Elemento destacado {n}</h4><p class="t-card-desc">Descripción breve del elemento</p><div class="t-card-foot-sell"><span class="t-card-price"><b>${40 + n}</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button></div></div>
			{/each}
		</CardRow>
		{/if}
	</div>
</div>
