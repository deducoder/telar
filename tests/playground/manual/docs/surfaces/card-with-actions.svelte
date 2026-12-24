<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import Button from '../../../../../components/Button/Button.svelte';
	import Card from '../../../../../components/Card/Card.svelte';
	import Menu from '../../../../../components/Menu/Menu.svelte';
</script>

{#snippet options()}
	<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" items={[{ value: 'edit', label: 'Editar' }, { value: 'cancel', label: 'Cancelar solicitud', danger: true, separated: true }]}>
		{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}
	</Menu>
{/snippet}

<div style="display:flex;flex-direction:column;gap:24px">
	<div style="display:flex;flex-direction:column;gap:8px">
		<Card title="Solicitud 7F3K" detail="10:41 · hace 2 min" {options}>
			<div class="t-items">
				<div class="t-item"><i>2 ×</i><span>Elemento uno<small>Detalle breve</small></span></div>
				<div class="t-item"><i>1 ×</i><span>Elemento dos</span></div>
			</div>
			<div class="t-total"><div><span>Total</span><small>Detalle de una línea.</small></div><span>$78</span></div>
			{#snippet actions()}<Button variant="text">Rechazar</Button><Button>Aceptar</Button>{/snippet}
		</Card>
		<span class="t-help">Pregunta · dos respuestas del mismo ancho; la que avanza en primario, a la derecha.</span>
	</div>
	<div style="display:flex;flex-direction:column;gap:8px">
		<Card title="Solicitud 4QX2" detail="10:38 · hace 5 min" {options}>
			<div class="t-items">
				<div class="t-item"><i>1 ×</i><span>Elemento tres<small>Detalle breve · Otro detalle</small></span></div>
			</div>
			<div class="t-total"><div><span>Total</span></div><span>$54</span></div>
			{#snippet actions()}<Button>Completar</Button>{/snippet}
		</Card>
		<span class="t-help">Paso · un solo primario a todo el ancho. Lo excepcional vive en las opciones de la cabecera.</span>
	</div>
	<div style="display:flex;flex-direction:column;gap:8px">
		<Card title="Solicitud 9MZ1" detail="09:12 · hace 1 h">
			{#snippet status()}<Badge status="done" label="Completada" plain />{/snippet}
			<div class="t-total"><div><span>Total</span></div><span>$78</span></div>
		</Card>
		<span class="t-help">Terminada · sin acciones; el estado va antes del detalle.</span>
	</div>
</div>
