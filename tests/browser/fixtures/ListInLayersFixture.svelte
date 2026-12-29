<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import List from '../../../components/List/List.svelte';
	import ListItem from '../../../components/ListItem/ListItem.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	/** A row of a `List` that opens a layer (`sheet` or `dialog`), which has a list of its own, a switch out of it and a list in one of its rows. */
	let { theme = 'light', layer = 'sheet' }: { theme?: string; layer?: string } = $props();
	let open = $state(false);
</script>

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
	<List title="Cuenta"><ListItem label="Avisos" onclick={() => (open = true)} /><ListItem label="Perfil" href="#perfil" /></List>
	{#if layer === 'sheet'}<Sheet bind:open title="Avisos" closeLabel="Cerrar">{@render inside()}</Sheet>{:else}<Dialog bind:open title="Avisos" closeLabel="Cerrar">{@render inside()}</Dialog>{/if}
</div>
