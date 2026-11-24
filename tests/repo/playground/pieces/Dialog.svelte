<script lang="ts" module>
	export const piece = {
		title: 'Dialog',
		board: '05 Surfaces',
		states: [
			'Confirmación',
			'Destructivo',
			'Con mensaje largo'
		],
		checks: {
			'Confirmación': '.t-dialog[role="alertdialog"] .t-btn--primary[data-initial]',
			'Destructivo': '.t-dialog .t-btn--destructive:not([data-initial]) ~ .t-btn--text[data-initial]',
			'Con mensaje largo': '.t-dialog p'
		},
		opens: {
			'Confirmación': 'button',
			'Destructivo': 'button',
			'Con mensaje largo': 'button'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Dialog from '../../../../components/Dialog.svelte';
	let o1 = $state(false);
	let o2 = $state(false);
	let o3 = $state(false);
</script>

<State name="Confirmación"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o1 = true)}>Abrir confirmación</button><Dialog bind:open={o1} title="¿Publicar los cambios?" message="Tus clientes verán el nuevo precio de inmediato." confirmLabel="Publicar" cancelLabel="Ahora no" /></State>
<State name="Destructivo"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o2 = true)}>Abrir aviso de borrado</button><Dialog bind:open={o2} destructive title="¿Borrar el producto?" message="Esta acción no se puede deshacer." confirmLabel="Borrar" cancelLabel="Conservar" /></State>
<State name="Con mensaje largo"><button type="button" class="t-btn t-btn--secondary" onclick={() => (o3 = true)}>Abrir aviso largo</button><Dialog bind:open={o3} title="Cambiar el horario" message="Los pedidos que ya estén en camino conservarán el horario anterior; los nuevos usarán el horario que acabas de elegir para toda la tienda." confirmLabel="Cambiar" cancelLabel="Cancelar" /></State>
