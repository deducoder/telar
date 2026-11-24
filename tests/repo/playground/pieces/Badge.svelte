<script lang="ts" module>
	export const piece = {
		title: 'Badge',
		board: '02 Selection',
		states: [
			'Normal',
			'Accent',
			'Éxito',
			'Advertencia',
			'Peligro',
			'Apagado',
			'Con ícono'
		],
		checks: {
			'Normal': 'span.t-badge:not([class*="t-badge--"])',
			'Accent': 'span.t-badge--accent',
			'Éxito': 'span.t-badge--success',
			'Advertencia': 'span.t-badge--warning',
			'Peligro': 'span.t-badge--danger',
			'Apagado': 'span.t-badge--muted',
			'Con ícono': 'span.t-badge .t-ico'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Normal"><span class="t-badge">Borrador</span></State>
<State name="Accent"><span class="t-badge t-badge--accent">Nuevo</span></State>
<State name="Éxito"><span class="t-badge t-badge--success">Pagado</span></State>
<State name="Advertencia"><span class="t-badge t-badge--warning">Por vencer</span></State>
<State name="Peligro"><span class="t-badge t-badge--danger">Cancelado</span></State>
<State name="Apagado"><span class="t-badge t-badge--muted">Archivado</span></State>
<State name="Con ícono"><span class="t-badge t-badge--success"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg>Verificado</span></State>
