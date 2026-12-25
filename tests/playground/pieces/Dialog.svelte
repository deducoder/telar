<script lang="ts" module>
	export const piece = {
		title: 'Dialog',
		board: 'Dialog',
		states: [
			'Confirmation',
			'Destructive',
			'Stacked',
			'One answer',
			'Long message',
			'Task',
			'Long task'
		],
		checks: {
			'Confirmation': '.t-dialog[role="alertdialog"] .t-decide > .t-btn--secondary + .t-btn--primary[data-initial]',
			'Destructive': '.t-dialog .t-decide > .t-btn--secondary[data-initial] + .t-btn--destructive:not([data-initial])',
			'Stacked': '.t-dialog .t-decide > .t-btn--secondary + .t-btn--destructive',
			'One answer': '.t-dialog .t-decide > .t-btn--primary:only-child',
			'Long message': '.t-dialog p',
			'Task': '.t-dialog--zones[role="dialog"] .t-dialog-foot > .t-btn--primary:only-child',
			'Long task': '.t-dialog--zones .t-dialog-foot > .t-btn--text + .t-btn--primary'
		},
		opens: {
			'Confirmation': 'button',
			'Destructive': 'button',
			'Stacked': 'button',
			'One answer': 'button',
			'Long message': 'button',
			'Task': 'button',
			'Long task': 'button'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Field from '../../../components/Field/Field.svelte';
	let o1 = $state(false);
	let o2 = $state(false);
	let o3 = $state(false);
	let o4 = $state(false);
	let o5 = $state(false);
	let o6 = $state(false);
	let o7 = $state(false);
</script>

<State name="Confirmation"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o1 = true)}>Abrir confirmación</button><Dialog bind:open={o1} title="¿Publicar los cambios?" message="Los cambios se verán de inmediato." confirmLabel="Publicar" cancelLabel="Ahora no" /></State>
<State name="Destructive"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o2 = true)}>Abrir aviso de borrado</button><Dialog bind:open={o2} destructive title="¿Borrar el elemento?" message="Esta acción no se puede deshacer." confirmLabel="Borrar" cancelLabel="Conservar" /></State>
<State name="Stacked"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o4 = true)}>Abrir aviso con respuestas largas</button><Dialog bind:open={o4} destructive title="¿Eliminar Sección uno?" message="Se elimina para siempre. Los elementos que tenga se quedan sin sección." confirmLabel="Eliminar la sección para siempre" cancelLabel="Conservar la sección" /></State>
<State name="One answer"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o5 = true)}>Abrir aviso de una respuesta</button><Dialog bind:open={o5} title="Se guardó el cambio" message="Lo verás en la lista en unos minutos." confirmLabel="Entendido" /></State>
<State name="Long message"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o3 = true)}>Abrir aviso largo</button><Dialog bind:open={o3} title="Cambiar el horario" message="Los elementos que ya existen conservarán el horario anterior; los nuevos usarán el horario que acabas de elegir para toda la cuenta." confirmLabel="Cambiar" cancelLabel="Cancelar" /></State>
<State name="Task"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o6 = true)}>Abrir tarea</button><Dialog bind:open={o6} width={560} title="Editar elemento" closeLabel="Cerrar" onsubmit={() => (o6 = false)}>
	<Field label="Nombre" value="Elemento uno" />
	<Field type="money" label="Precio" value={120} />
	<DatePicker label="Disponible desde" value="2026-12-22" />
	{#snippet footer()}<Button type="submit">Guardar</Button>{/snippet}
</Dialog></State>
<State name="Long task"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o7 = true)}>Abrir tarea larga</button><Dialog bind:open={o7} width={560} title="Editar elemento" closeLabel="Cerrar" onsubmit={() => (o7 = false)}>
	{#each ['Nombre', 'Descripción', 'Sección', 'Proveedor', 'Código', 'Medida', 'Color', 'Material', 'Lugar', 'Nota'] as label (label)}<Field {label} />{/each}
	{#snippet footer({ close })}<Button variant="text" danger onclick={close}>Eliminar</Button><Button type="submit">Guardar</Button>{/snippet}
</Dialog></State>
