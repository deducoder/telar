<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light', long }: { theme?: string; long?: string } = $props();
	const WORD = 'Supercalifragilisticoespialidosoextraordinariamentelargo';
	const dots = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
</script>

{#snippet options()}<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={dots} /></svg></button>{/snippet}

<!-- With the component and with the classes by hand: cards whose text fits, or, with `long`, a word wider than the card in each of their parts -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:12px">
	{#if long}
		<div id="comp"><Card title={WORD} detail="Sábados, 10:00" {options}><p>{WORD}</p></Card></div>
		<div id="hand"><article class="t-card"><h4>{WORD}</h4><p>{WORD}</p></article></div>
		<div id="detail"><Card title="Taller" detail={WORD} {options} /></div>
		<div id="help"><Card title="Taller" help={WORD} /></div>
		<div id="summary"><Card title="Taller" summary={WORD}><p>Quedan 4 lugares.</p></Card></div>
		<div id="total"><Card title="Taller" totalLabel={WORD} total="$180" /></div>
		<div id="fixed-content"><Card title="Taller" fixed><p>{WORD}</p></Card></div>
		<div id="fixed-help"><Card title="Taller" help={WORD} fixed /></div>
		<div id="fixed-total"><Card title="Taller" totalLabel={WORD} total="$180" fixed /></div>
		<div id="sell" style="width:170px"><article class="t-card t-card--sell"><h4>{WORD}</h4></article></div>
	{:else}
		<div id="comp"><Card title="Taller de dibujo" detail="Sábados, 10:00" {options}><p>Quedan 4 lugares.</p></Card></div>
		<div id="hand"><article class="t-card"><h4>Taller de dibujo</h4><p>Quedan 4 lugares.</p></article></div>
		<div id="help"><Card title="Taller" help="Se paga al llegar" /></div>
		<div id="total"><Card title="Taller" summary="2 sesiones" totalLabel="Total" total="$180" /></div>
		<div id="sell" style="width:170px"><article class="t-card t-card--sell"><h4>Taller de dibujo para principiantes</h4></article></div>
	{/if}
</div>
