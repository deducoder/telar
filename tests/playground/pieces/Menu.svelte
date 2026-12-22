<script lang="ts" module>
	export const piece = {
		title: 'Menu',
		board: 'Menus and dialogs',
		states: [
			'With actions',
			'Disabled option with reason',
			'With danger and separator'
		],
		checks: {
			'With actions': '.t-menu[role="menu"] > button[role="menuitem"] + button[role="menuitem"] + button[role="menuitem"]:not(.danger)',
			'Disabled option with reason': '.t-menu .t-menu-two > small',
			'With danger and separator': '.t-menu > hr + button.danger[role="menuitem"]'
		},
		opens: {
			'With actions': 'button[aria-haspopup]',
			'Disabled option with reason': 'button[aria-haspopup]',
			'With danger and separator': 'button[aria-haspopup]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
</script>

<State name="With actions"><Menu items={[{ value: 'e', label: 'Editar' }, { value: 'd', label: 'Duplicar' }, { value: 'c', label: 'Compartir' }]} label="Opciones del elemento" triggerClass="t-btn t-btn--secondary">{#snippet trigger()}Opciones{/snippet}</Menu></State>
<State name="Disabled option with reason"><Menu items={[{ value: 'e', label: 'Editar' }, { value: 'p', label: 'Publicar', off: true, reason: 'Falta una foto' }]} label="Opciones del elemento" triggerClass="t-btn t-btn--secondary">{#snippet trigger()}Opciones{/snippet}</Menu></State>
<State name="With danger and separator"><Menu items={[{ value: 'e', label: 'Editar' }, { value: 'd', label: 'Duplicar' }, { value: 'x', label: 'Borrar', danger: true, separated: true }]} label="Opciones del elemento" triggerClass="t-btn t-btn--secondary">{#snippet trigger()}Opciones{/snippet}</Menu></State>
