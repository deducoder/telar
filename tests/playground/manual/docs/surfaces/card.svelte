<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
	import Menu from '../../../../../components/Menu/Menu.svelte';
	import OptionGroup from '../../../../../components/OptionGroup/OptionGroup.svelte';

	let headed = $state(true);
	let stated = $state(false);
	let optioned = $state(false);
	let count = $state('2');
</script>

{#snippet status()}<Badge status="attention" label="Requiere atención" plain />{/snippet}

{#snippet options()}
	<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" items={[{ value: 'detail', label: 'Ver detalle' }, { value: 'share', label: 'Compartir' }]}>
		{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}
	</Menu>
{/snippet}

{#snippet actions()}
	{#if count === '2'}<Button variant="text">Rechazar</Button>{/if}
	<Button>Aceptar</Button>
{/snippet}

<div style="display:flex;flex-direction:column;gap:24px">
	<Card
		title={headed ? 'Permiso de obra' : undefined}
		detail={headed ? 'Vence el 30 de diciembre' : undefined}
		status={headed && stated ? status : undefined}
		options={headed && optioned ? options : undefined}
		actions={count === '0' ? undefined : actions}
	>
		<p>Faltan dos documentos.</p>
	</Card>
	<OptionGroup label="Acciones" bind:value={count} options={[{ value: '0', label: 'Ninguna' }, { value: '1', label: 'Una' }, { value: '2', label: 'Dos' }]} />
	<div class="t-group">
		<label class="t-line"><span>Con cabecera</span><input type="checkbox" class="t-switch" bind:checked={headed} /></label>
		<label class="t-line"><span>Con estado</span><input type="checkbox" class="t-switch" bind:checked={stated} /></label>
		<label class="t-line"><span>Con opciones</span><input type="checkbox" class="t-switch" bind:checked={optioned} /></label>
	</div>
</div>
