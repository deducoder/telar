<script lang="ts">
	import { tick } from 'svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import SidePanel from '../../../../../components/SidePanel/SidePanel.svelte';

	let { zones = 'all', long = false, ...props }: { zones?: string; long?: boolean; [prop: string]: any } = $props();
	let open = $state(true);
	let list = $state<HTMLElement>();
	let room = $state(0);

	async function close() {
		open = false;
		await tick();
		list?.querySelector('button')?.focus();
	}
</script>

<!-- Where both do not fit, the list waits until the panel closes -->
<div style="display:flex;gap:24px;height:320px" bind:clientWidth={room}>
	<div style="flex:1;min-width:0" style:display={open && room < 540 ? 'none' : undefined} bind:this={list}>
		<List label="Elementos">
			<ListItem label="Silla" detail="$120" onclick={() => (open = true)} />
		</List>
	</div>
	{#if zones === 'head'}
		<SidePanel {...props} bind:open>
			{#snippet header()}
				<div style="display:flex;align-items:center;gap:4px">
					<h2 style="flex:1">Silla</h2>
					<IconButton label="Cerrar" variant="text" onclick={close}>
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
					</IconButton>
				</div>
			{/snippet}
			<p style="margin:0">Disponible desde el 22 de diciembre.</p>
			{#if long}
				<p style="margin:12px 0 0">Aquí va lo que el producto quiera contar del elemento: texto, una lista o una conversación.</p>
				<p style="margin:12px 0 0">Lo que no cabe se desplaza, y el resto sigue a la vista.</p>
				<p style="margin:12px 0 0">Sección uno. Se actualizó ayer por la tarde.</p>
				<p style="margin:12px 0 0">Tiene dos notas y un archivo.</p>
			{/if}
		</SidePanel>
	{:else if zones === 'foot'}
		<SidePanel {...props} bind:open>
			<p style="margin:0">Disponible desde el 22 de diciembre.</p>
			{#if long}
				<p style="margin:12px 0 0">Aquí va lo que el producto quiera contar del elemento: texto, una lista o una conversación.</p>
				<p style="margin:12px 0 0">Lo que no cabe se desplaza, y el resto sigue a la vista.</p>
				<p style="margin:12px 0 0">Sección uno. Se actualizó ayer por la tarde.</p>
				<p style="margin:12px 0 0">Tiene dos notas y un archivo.</p>
			{/if}
			{#snippet footer()}
				<div class="t-decide">
					<Button variant="secondary" onclick={close}>Rechazar</Button>
					<Button onclick={close}>Aceptar</Button>
				</div>
			{/snippet}
		</SidePanel>
	{:else}
		<SidePanel {...props} bind:open>
			{#snippet header()}
				<div style="display:flex;align-items:center;gap:4px">
					<h2 style="flex:1">Silla</h2>
					<IconButton label="Cerrar" variant="text" onclick={close}>
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
					</IconButton>
				</div>
			{/snippet}
			<p style="margin:0">Disponible desde el 22 de diciembre.</p>
			{#if long}
				<p style="margin:12px 0 0">Aquí va lo que el producto quiera contar del elemento: texto, una lista o una conversación.</p>
				<p style="margin:12px 0 0">Lo que no cabe se desplaza, y el resto sigue a la vista.</p>
				<p style="margin:12px 0 0">Sección uno. Se actualizó ayer por la tarde.</p>
				<p style="margin:12px 0 0">Tiene dos notas y un archivo.</p>
			{/if}
			{#snippet footer()}
				<div class="t-decide">
					<Button variant="secondary" onclick={close}>Rechazar</Button>
					<Button onclick={close}>Aceptar</Button>
				</div>
			{/snippet}
		</SidePanel>
	{/if}
</div>
