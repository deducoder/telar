<script lang="ts" module>
	export const piece = {
		title: 'Dialog',
		board: 'Menus and dialogs',
		states: [
			'Confirmation',
			'Destructive',
			'Stacked',
			'One answer',
			'Long message'
		],
		checks: {
			'Confirmation': '.t-dialog[role="alertdialog"] .t-decide > .t-btn--secondary + .t-btn--primary[data-initial]',
			'Destructive': '.t-dialog .t-decide > .t-btn--secondary[data-initial] + .t-btn--destructive:not([data-initial])',
			'Stacked': '.t-dialog .t-decide > .t-btn--secondary + .t-btn--destructive',
			'One answer': '.t-dialog .t-decide > .t-btn--primary:only-child',
			'Long message': '.t-dialog p'
		},
		opens: {
			'Confirmation': 'button',
			'Destructive': 'button',
			'Stacked': 'button',
			'One answer': 'button',
			'Long message': 'button'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	let o1 = $state(false);
	let o2 = $state(false);
	let o3 = $state(false);
	let o4 = $state(false);
	let o5 = $state(false);
</script>

<State name="Confirmation"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o1 = true)}>Abrir confirmación</button><Dialog bind:open={o1} title="¿Publicar los cambios?" message="Los cambios se verán de inmediato." confirmLabel="Publicar" cancelLabel="Ahora no" /></State>
<State name="Destructive"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o2 = true)}>Abrir aviso de borrado</button><Dialog bind:open={o2} destructive title="¿Borrar el elemento?" message="Esta acción no se puede deshacer." confirmLabel="Borrar" cancelLabel="Conservar" /></State>
<State name="Stacked"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o4 = true)}>Abrir aviso con respuestas largas</button><Dialog bind:open={o4} destructive title="¿Eliminar Sección uno?" message="Se elimina para siempre. Los elementos que tenga se quedan sin sección." confirmLabel="Eliminar la sección para siempre" cancelLabel="Conservar la sección" /></State>
<State name="One answer"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o5 = true)}>Abrir aviso de una respuesta</button><Dialog bind:open={o5} title="Se guardó el cambio" message="Lo verás en la lista en unos minutos." confirmLabel="Entendido" /></State>
<State name="Long message"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o3 = true)}>Abrir aviso largo</button><Dialog bind:open={o3} title="Cambiar el horario" message="Los elementos que ya existen conservarán el horario anterior; los nuevos usarán el horario que acabas de elegir para toda la cuenta." confirmLabel="Cambiar" cancelLabel="Cancelar" /></State>
