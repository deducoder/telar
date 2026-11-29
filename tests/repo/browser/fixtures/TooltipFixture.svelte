<script lang="ts">
	import Tooltip from '../../../../components/Tooltip/Tooltip.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:80px 16px;display:flex;gap:80px">
	<span id="component"><Tooltip label="Component tip"><span>A</span></Tooltip></span>
	<!-- The CSS-only form, with no component: its own hover rule waits before showing. -->
	<span class="t-tipwrap" id="plain">
		<button type="button" class="t-iconbtn" aria-label="Plain tip">B</button>
		<span class="t-tip" aria-hidden="true">Plain tip</span>
	</span>
</div>
