<script lang="ts">
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const dots = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
</script>

{#snippet options()}<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Más opciones"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={dots} /></svg></button>{/snippet}

<!-- Cards whose text fits: with the component and with the classes by hand -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:12px">
	<div id="comp"><Card title="Taller de dibujo" detail="Sábados, 10:00" {options}><p>Quedan 4 lugares.</p></Card></div>
	<div id="hand"><article class="t-card"><h4>Taller de dibujo</h4><p>Quedan 4 lugares.</p></article></div>
	<div id="help"><Card title="Taller" help="Se paga al llegar" /></div>
	<div id="total"><Card title="Taller" summary="2 sesiones" totalLabel="Total" total="$180" /></div>
</div>
