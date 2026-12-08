<script lang="ts">
	import AddButton from '../../../../components/AddButton/AddButton.svelte';

	// An add button under a list that grows: with the classes only, or with `AddButton` when `component` is set. `label` is its text, long or short
	let { theme = 'light', label = 'Agregar elemento', component = '' }: { theme?: string; label?: string; component?: string } = $props();
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:24px 16px;box-sizing:border-box">
	<div id="list" style="display:flex;flex-direction:column;gap:8px">
		<a class="t-row" href="#uno">Elemento uno</a>
		<a class="t-row" href="#dos">Elemento dos</a>
	</div>
	<div id="below" style="margin-top:8px">
		{#if component}
			<AddButton {label} />
		{:else}
			<div class="t-add">
				<button type="button" class="t-btn t-btn--text t-btn--small t-btn--icon"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>{label}</button>
			</div>
		{/if}
	</div>
</div>
