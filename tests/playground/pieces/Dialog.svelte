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
			'Long task',
			'Question',
			'Wide detail'
		],
		checks: {
			'Confirmation': '.t-dialog[role="alertdialog"] .t-decide > .t-btn--secondary + .t-btn--primary[data-initial]',
			'Destructive': '.t-dialog .t-decide > .t-btn--secondary[data-initial] + .t-btn--destructive:not([data-initial])',
			'Stacked': '.t-dialog .t-decide > .t-btn--secondary + .t-btn--destructive',
			'One answer': '.t-dialog .t-decide > .t-btn--primary:only-child',
			'Long message': '.t-dialog p',
			'Task': '.t-dialog--zones[role="dialog"] .t-dialog-foot .t-btn--primary:only-child',
			'Long task': '.t-dialog--zones .t-dialog-foot .t-btn--text + .t-btn--primary',
			'Question': '.t-dialog--zones[role="alertdialog"] .t-decide > .t-btn--text[data-initial] + .t-btn--destructive',
			'Wide detail': '.t-dialog--zones .t-dialog-head + .t-dialog-body:last-child'
		},
		opens: {
			'Confirmation': 'button',
			'Destructive': 'button',
			'Stacked': 'button',
			'One answer': 'button',
			'Long message': 'button',
			'Task': 'button',
			'Long task': 'button',
			'Question': 'button',
			'Wide detail': 'button'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Question from '../manual/docs/dialog/dialog.svelte';
	import Detail from '../manual/docs/dialog/dialog-detail.svelte';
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
{#snippet head(close: () => void)}<div style="display:flex;align-items:flex-start;gap:8px"><h2 style="flex:1;min-width:0">Editar elemento</h2><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" style="margin-block:-8px" onclick={close}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg></button></div>{/snippet}
<State name="Task"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o6 = true)}>Abrir tarea</button><Dialog bind:open={o6} label="Editar elemento" width={560}>
	{#snippet header()}{@render head(() => (o6 = false))}{/snippet}
	<div style="display:flex;flex-direction:column;gap:16px">
		<Field label="Nombre" value="Elemento uno" data-initial />
		<Field type="money" label="Precio" value={120} />
		<DatePicker label="Disponible desde" value="2026-12-22" />
	</div>
	{#snippet footer()}<div style="display:flex;justify-content:flex-end"><Button onclick={() => (o6 = false)}>Guardar</Button></div>{/snippet}
</Dialog></State>
<State name="Long task"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o7 = true)}>Abrir tarea larga</button><Dialog bind:open={o7} label="Editar elemento" width={560}>
	{#snippet header()}{@render head(() => (o7 = false))}{/snippet}
	<div style="display:flex;flex-direction:column;gap:16px">
		{#each ['Nombre', 'Descripción', 'Sección', 'Proveedor', 'Código', 'Medida', 'Color', 'Material', 'Lugar', 'Nota'] as label, at (label)}<Field {label} data-initial={at ? undefined : ''} />{/each}
	</div>
	{#snippet footer()}<div style="display:flex;justify-content:flex-end;gap:8px"><Button variant="text" danger onclick={() => (o7 = false)}>Eliminar</Button><Button onclick={() => (o7 = false)}>Guardar</Button></div>{/snippet}
</Dialog></State>
<State name="Question"><Question /></State>
<State name="Wide detail"><Detail /></State>
