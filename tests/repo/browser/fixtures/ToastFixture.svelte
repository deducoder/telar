<script lang="ts">
	import Toast from '../../../../components/Toast/Toast.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const toast = { id: 1, tone: 'info' as const, text: 'Item removed', undoLabel: 'Undo', onundo: () => {} };
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:400px">
	<Toast {toast} />
	<button type="button" id="bare" class="t-link" style="margin-top:120px">Bare link button</button>
</div>
