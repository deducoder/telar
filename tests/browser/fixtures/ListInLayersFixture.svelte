<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import List from '../../../components/List/List.svelte';
	import ListItem from '../../../components/ListItem/ListItem.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	/** A row of a `List` that opens a layer (`sheet`, `dialog` or the side `panel`), which has a list of its own, a switch out of it and a list in one of its rows. With `within` the layer is written in the list that opens it, as a row that comes with its layer. */
	let { theme = 'light', layer = 'sheet', within = '' }: { theme?: string; layer?: string; within?: string } = $props();
	let open = $state(false);
</script>

{#snippet opened()}
	{#if layer === 'sheet'}<Sheet bind:open title="Avisos" closeLabel="Cerrar">{@render inside()}</Sheet>{:else if layer === 'panel'}<SidePanel bind:open label="Avisos">{@render inside()}</SidePanel>{:else}<Dialog bind:open title="Avisos" closeLabel="Cerrar">{@render inside()}</Dialog>{/if}
{/snippet}
{#snippet inside()}
	<List title="Avisos" plain>
		<Switch label="Correo" />
		<ListItem label="Folio" value="A-1042" />
		<ListItem label="Varios">
			{#snippet end()}<List label="Dentro" plain><ListItem label="Uno" href="#uno" /><Switch label="Dos" /></List>{/snippet}
		</ListItem>
	</List>
	<Switch label="Suelto" />
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<List title="Cuenta"><ListItem label="Avisos" onclick={() => (open = true)} />{#if within}{@render opened()}{/if}<ListItem label="Perfil" href="#perfil" /></List>
	{#if !within}{@render opened()}{/if}
</div>
