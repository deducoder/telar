<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
	import Menu from '../../../../../components/Menu/Menu.svelte';
</script>

{#snippet options()}
	<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" items={[{ value: 'detail', label: 'Ver detalle' }, { value: 'edit', label: 'Editar' }, { value: 'cancel', label: 'Cancelar solicitud', danger: true, separated: true }]}>
		{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}
	</Menu>
{/snippet}

<Card title="Solicitud 4QX2" detail="10:38 · hace 5 min" {options}>
	<div class="t-items">
		<div class="t-item"><i>1 ×</i><span>Elemento tres<small>Detalle breve · Otro detalle</small></span></div>
	</div>
	<div class="t-total"><div><span>Total</span></div><span>$54</span></div>
	{#snippet actions()}<Button>Completar</Button>{/snippet}
</Card>
