<script lang="ts" module>
	export const piece = {
		title: 'Menu',
		board: '05 Surfaces',
		states: [
			'Con acciones',
			'Opción apagada con razón',
			'Con peligro y separador'
		],
		checks: {
			'Con acciones': '.t-menu[role="menu"] > button[role="menuitem"] + button[role="menuitem"] + button[role="menuitem"]:not(.danger)',
			'Opción apagada con razón': '.t-menu .t-menu-two > small',
			'Con peligro y separador': '.t-menu > hr + button.danger[role="menuitem"]'
		},
		opens: {
			'Con acciones': 'button[aria-haspopup]',
			'Opción apagada con razón': 'button[aria-haspopup]',
			'Con peligro y separador': 'button[aria-haspopup]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Menu from '../../../../components/Menu.svelte';
</script>

<State name="Con acciones"><Menu items={[{ value: 'e', label: 'Editar' }, { value: 'd', label: 'Duplicar' }, { value: 'c', label: 'Compartir' }]} label="Opciones del producto" triggerClass="t-btn t-btn--secondary">{#snippet trigger()}Opciones{/snippet}</Menu></State>
<State name="Opción apagada con razón"><Menu items={[{ value: 'e', label: 'Editar' }, { value: 'p', label: 'Publicar', off: true, reason: 'Falta una foto' }]} label="Opciones del producto" triggerClass="t-btn t-btn--secondary">{#snippet trigger()}Opciones{/snippet}</Menu></State>
<State name="Con peligro y separador"><Menu items={[{ value: 'e', label: 'Editar' }, { value: 'd', label: 'Duplicar' }, { value: 'x', label: 'Borrar', danger: true, separated: true }]} label="Opciones del producto" triggerClass="t-btn t-btn--secondary">{#snippet trigger()}Opciones{/snippet}</Menu></State>
