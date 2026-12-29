<script lang="ts">
	import ActionBar from '../../../../../components/ActionBar/ActionBar.svelte';

	let { list = true, chosen = [], ...props }: { list?: boolean; chosen?: number[]; [prop: string]: any } = $props();
	let box = $state<HTMLElement | undefined>(undefined);
</script>

<div style="position:relative;height:100%;min-height:112px;overflow:hidden;transform:translateZ(0)">
	<div bind:this={box} style="position:absolute;inset:0;overflow:auto;box-sizing:border-box;padding:24px 16px">
		{#if list}
			<h3 style="margin:0;font:500 18px/24px var(--font-text)">Fotos</h3>
			<label style="display:flex;align-items:center;gap:12px;padding:12px 0;font:400 16px/24px var(--font-text)"><input type="checkbox" class="t-check" checked={chosen.length === 24} indeterminate={chosen.length > 0 && chosen.length < 24} onchange={(event) => (chosen = event.currentTarget.checked ? Array.from({ length: 24 }, (_, at) => at + 1) : [])} />{chosen.length ? `${chosen.length} de 24` : 'Elegir todo'}</label>
			<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">
				{#each { length: 24 } as _, at (at)}
					<label style="position:relative"><span class="t-img t-img--1x1"></span><input type="checkbox" class="t-check" value={at + 1} bind:group={chosen} aria-label="Foto {at + 1}" style="position:absolute;top:8px;right:8px" /></label>
				{/each}
			</div>
		{/if}
	</div>
	<ActionBar label="Con lo elegido" open={chosen.length > 0} scroller={box} {...props} />
</div>
