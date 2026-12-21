<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const w = window as unknown as { __opened: string[]; __menu: string[] };
	w.__opened = [];
	w.__menu = [];
	const OPTIONS = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:8px">
	{#each ['Elemento uno', 'Elemento dos'] as name (name)}
		<div class="t-row t-row--open" data-name={name}>
			<span class="ph t-img" data-part="thumb"></span>
			<button type="button" class="t-row-open" onclick={() => w.__opened.push(name)}>{name}<small>Detalle breve</small></button>
			<span class="t-row-price" data-part="price"><b>$45</b></span>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Opciones de {name}" onclick={() => w.__menu.push(name)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={OPTIONS} /></svg>
			</button>
		</div>
	{/each}
</div>
