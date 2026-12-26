<script lang="ts" module>
	export const piece = {
		title: 'Steps',
		board: 'Steps',
		states: [
			'Vertical',
			'Vertical with an error',
			'Vertical done',
			'Horizontal',
			'Horizontal with a warning',
			'Compact',
			'Compact on hold',
			'One step'
		],
		checks: {
			'Vertical': '.t-steps--vertical > .t-step--info.is-current .t-ico--running',
			'Vertical with an error': '.t-steps--vertical > .t-step--danger.is-current',
			'Vertical done': '.t-steps--vertical > .t-step--success:last-child',
			'Horizontal': '.t-steps:not(.t-steps--vertical):not(.t-steps--compact) > .t-step--info.is-current',
			'Horizontal with a warning': '.t-steps > .t-step--warning.is-stopped .t-step-sym',
			'Compact': '.t-steps-box > .t-steps-line.t-step--info + .t-steps--compact',
			'Compact on hold': '.t-steps-box > .t-steps-line.t-step--muted + .t-steps--compact',
			'One step': '.t-steps--vertical > .t-step:only-child'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Steps from '../../../components/Steps/Steps.svelte';
</script>

<State name="Vertical"><Steps steps={[{ name: 'Recibido', status: 'done', detail: 'Lunes' }, { name: 'Revisión', status: 'running', detail: 'Dos días' }, { name: 'Firma', status: 'waiting' }, { name: 'Cierre', status: 'waiting' }]} /></State>
<State name="Vertical with an error"><Steps steps={[{ name: 'Recibido', status: 'done', detail: 'Lunes' }, { name: 'Revisión', status: 'failed', detail: 'Dos días' }, { name: 'Firma', status: 'waiting' }, { name: 'Cierre', status: 'waiting' }]} /></State>
<State name="Vertical done"><Steps steps={[{ name: 'Recibido', status: 'done', detail: 'Lunes' }, { name: 'Revisión', status: 'done', detail: 'Dos días' }, { name: 'Firma', status: 'done' }, { name: 'Cierre', status: 'done' }]} /></State>
<State name="Horizontal"><Steps steps={[{ name: 'Recibido', status: 'done' }, { name: 'Revisión', status: 'running' }, { name: 'Firma', status: 'waiting' }, { name: 'Cierre', status: 'waiting' }]} layout="horizontal" /></State>
<State name="Horizontal with a warning"><Steps steps={[{ name: 'Recibido', status: 'done' }, { name: 'Revisión', status: 'attention' }, { name: 'Firma', status: 'waiting' }, { name: 'Cierre', status: 'waiting' }]} layout="horizontal" /></State>
<State name="Compact"><Steps steps={[{ name: 'Recibido', status: 'done' }, { name: 'Revisión', status: 'running' }, { name: 'Firma', status: 'waiting' }, { name: 'Cierre', status: 'waiting' }]} layout="compact" /></State>
<State name="Compact on hold"><Steps steps={[{ name: 'Recibido', status: 'done' }, { name: 'Revisión', status: 'paused' }, { name: 'Firma', status: 'waiting' }, { name: 'Cierre', status: 'waiting' }]} layout="compact" /></State>
<State name="One step"><Steps steps={[{ name: 'Copia de seguridad', status: 'done', detail: 'Lista a las 10:20' }]} /></State>
