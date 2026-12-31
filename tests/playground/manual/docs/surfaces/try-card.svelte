<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
	import Menu from '../../../../../components/Menu/Menu.svelte';

	let { acts = '', stated = false, optioned = false, ...props }: { acts?: string; stated?: boolean; optioned?: boolean; [prop: string]: any } = $props();
</script>

{#snippet status()}
	<Badge status="attention" label="Requiere atención" plain />
{/snippet}
{#snippet options()}
	<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" items={[{ value: 'edit', label: 'Editar' }, { value: 'share', label: 'Compartir' }]}>
		{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}
	</Menu>
{/snippet}
{#snippet actions()}
	{#if acts === 'two'}
		<Button variant="text">Rechazar</Button>
		<Button>Aceptar</Button>
	{:else}
		<Button>Aceptar</Button>
	{/if}
{/snippet}
<Card {...props} status={stated ? status : undefined} options={optioned ? options : undefined} actions={acts ? actions : undefined}>
	<p>Faltan dos documentos.</p>
</Card>
