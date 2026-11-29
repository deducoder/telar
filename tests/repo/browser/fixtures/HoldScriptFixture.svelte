<script lang="ts">
	import '../../../../components/shared/hold.js';
	import HoldLinksFixture from './HoldLinksFixture.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
</script>

<HoldLinksFixture {theme} />
