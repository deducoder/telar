<script lang="ts" module>
	export const piece = {
		title: 'Days',
		board: '02 Selection',
		states: [
			'None',
			'Weekdays',
			'All',
			'Some days'
		],
		checks: {
			'None': '.t-days > button[aria-pressed="false"][aria-label="Lunes"]',
			'Weekdays': '.t-days > button[aria-label="Viernes"][aria-pressed="true"] + button[aria-label="Sábado"][aria-pressed="false"]',
			'All': '.t-days > button[aria-label="Domingo"][aria-pressed="true"]',
			'Some days': '.t-days > button[aria-label="Martes"][aria-pressed="true"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Days from '../../../../components/Days.svelte';
</script>

<State name="None"><Days label="Días de entrega" days={[{short:'Lu',name:'Lunes'},{short:'Ma',name:'Martes'},{short:'Mi',name:'Miércoles'},{short:'Ju',name:'Jueves'},{short:'Vi',name:'Viernes'},{short:'Sá',name:'Sábado'},{short:'Do',name:'Domingo'}]} value={[]} words={{ none: 'Ningún día', all: 'Todos los días', range: (a, b) => a + ' a ' + b, join: (p) => p.join(', ') }} /></State>
<State name="Weekdays"><Days label="Días de entrega" days={[{short:'Lu',name:'Lunes'},{short:'Ma',name:'Martes'},{short:'Mi',name:'Miércoles'},{short:'Ju',name:'Jueves'},{short:'Vi',name:'Viernes'},{short:'Sá',name:'Sábado'},{short:'Do',name:'Domingo'}]} value={[0,1,2,3,4]} words={{ none: 'Ningún día', all: 'Todos los días', range: (a, b) => a + ' a ' + b, join: (p) => p.join(', ') }} /></State>
<State name="All"><Days label="Días de entrega" days={[{short:'Lu',name:'Lunes'},{short:'Ma',name:'Martes'},{short:'Mi',name:'Miércoles'},{short:'Ju',name:'Jueves'},{short:'Vi',name:'Viernes'},{short:'Sá',name:'Sábado'},{short:'Do',name:'Domingo'}]} value={[0,1,2,3,4,5,6]} words={{ none: 'Ningún día', all: 'Todos los días', range: (a, b) => a + ' a ' + b, join: (p) => p.join(', ') }} /></State>
<State name="Some days"><Days label="Días de entrega" days={[{short:'Lu',name:'Lunes'},{short:'Ma',name:'Martes'},{short:'Mi',name:'Miércoles'},{short:'Ju',name:'Jueves'},{short:'Vi',name:'Viernes'},{short:'Sá',name:'Sábado'},{short:'Do',name:'Domingo'}]} value={[1,3,6]} words={{ none: 'Ningún día', all: 'Todos los días', range: (a, b) => a + ' a ' + b, join: (p) => p.join(', ') }} /></State>
