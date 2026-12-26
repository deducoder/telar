<script lang="ts">
	import Toast from '../../../components/Toast/Toast.svelte';

	/** A product that tells two things, one after the other. */
	let { theme = 'light' }: { theme?: string } = $props();
	let toast = $state<{ id: number; tone: 'success' | 'info'; text: string } | null>(null);
	let next = 0;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:500px;position:relative">
	<button type="button" id="save" style="position:fixed;bottom:0" onclick={() => (toast = { id: ++next, tone: 'success', text: 'Guardado' })}>Save</button>
	<button type="button" id="share" style="position:fixed;bottom:0;right:0" onclick={() => (toast = { id: ++next, tone: 'info', text: 'Enlace copiado' })}>Share</button>
	<Toast {toast} ondismiss={() => (toast = null)} />
</div>
