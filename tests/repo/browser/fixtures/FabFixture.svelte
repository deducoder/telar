<script lang="ts">
	import Fab from '../../../../components/Fab/Fab.svelte';

	let { theme = 'light', href = '' }: { theme?: string; href?: string } = $props();
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:3000px">
	<Fab label="Create" icon={PLUS} href={href || undefined} />
</div>
