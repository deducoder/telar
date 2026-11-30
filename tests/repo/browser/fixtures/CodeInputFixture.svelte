<script lang="ts">
	import CodeInput from '../../../../components/CodeInput/CodeInput.svelte';

	let { length = 6, theme = 'light' }: { length?: number; theme?: string } = $props();
</script>

<!-- A screen of a phone: 16 px of margin on each side, as the layout of the canvas says. -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px 16px">
	<CodeInput {length} label="Code" />
</div>
