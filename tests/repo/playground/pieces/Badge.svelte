<script lang="ts" module>
	export const piece = {
		title: 'Badge',
		board: '07 Feedback',
		states: [
			'Default',
			'Accent',
			'Success',
			'Warning',
			'Danger',
			'Muted',
			'With icon',
			'Status',
			'Compact'
		],
		checks: {
			'Default': 'span.t-badge:not([class*="t-badge--"])',
			'Accent': 'span.t-badge--accent',
			'Success': 'span.t-badge--success',
			'Warning': 'span.t-badge--warning',
			'Danger': 'span.t-badge--danger',
			'Muted': 'span.t-badge--muted',
			'With icon': 'span.t-badge .t-ico',
			'Status': 'span.t-badge--warning svg.t-ico circle',
			'Compact': 'span.t-badge--compact[role="img"][aria-label]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Badge from '../../../../components/Badge/Badge.svelte';
</script>

<State name="Default"><span class="t-badge">Borrador</span></State>
<State name="Accent"><span class="t-badge t-badge--accent">Nuevo</span></State>
<State name="Success"><span class="t-badge t-badge--success">Aprobada</span></State>
<State name="Warning"><span class="t-badge t-badge--warning">Pendiente</span></State>
<State name="Danger"><span class="t-badge t-badge--danger">Cancelada</span></State>
<State name="Muted"><span class="t-badge t-badge--muted">Archivada</span></State>
<State name="With icon"><span class="t-badge t-badge--success"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg>Verificado</span></State>
<State name="Status"><Badge status="running" label="En curso" /></State>
<State name="Compact"><Badge status="paused" label="En pausa" compact /></State>
