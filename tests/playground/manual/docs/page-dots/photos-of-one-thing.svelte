<script lang="ts">
	import PageDots from '../../../../../components/PageDots/PageDots.svelte';
</script>

<div class="rowbox">
	<div class="slides">
		<span class="t-img t-img--4x3"></span>
		<span class="t-img t-img--4x3"></span>
		<span class="t-img t-img--4x3"></span>
	</div>
	<PageDots count={3} position={(n, total) => `Foto ${n} de ${total}`} />
</div>

<style>
	.rowbox { width: 100%; max-width: 328px; margin-inline: auto; }
	.slides { display: flex; align-items: flex-start; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
	.slides > :global(*) { flex: 0 0 100%; scroll-snap-align: start; scroll-snap-stop: always; }
</style>
