<script lang="ts">
	import Badge from '../../../components/Badge/Badge.svelte';
	import Card from '../../../components/Card/Card.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- A card with its status in the line of detail, with the component and with the classes by hand -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:12px">
	<div id="comp"><Card title="Permiso de obra" detail="Vence el 30">{#snippet status()}<Badge status="running" label="En curso" plain />{/snippet}</Card></div>
	<div id="legacy"><article class="t-card"><div class="t-card-head"><div><h4>Permiso de obra</h4><span><Badge status="running" label="En curso" plain /><span>· Vence el 30</span></span></div></div></article></div>
</div>
