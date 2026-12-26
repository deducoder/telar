<script lang="ts" module>
	export const piece = {
		title: 'Figures',
		board: 'Figures',
		states: [
			'One',
			'Two',
			'Three',
			'Four',
			'With change',
			'Change with long names',
			'Long values',
			'Four long values'
		],
		checks: {
			'One': '.t-figs > div:only-child > dt + dd',
			'Two': '.t-figs > div:nth-child(2):last-child',
			'Three': '.t-figs > div:nth-child(3):last-child',
			'Four': '.t-figs > div:nth-child(4):last-child',
			'With change': '.t-figs dd + .t-figs-change',
			'Change with long names': '.t-figs > div:nth-child(3) > .t-figs-change',
			'Long values': '.t-figs > div:nth-child(3):last-child',
			'Four long values': '.t-figs > div:nth-child(4):last-child'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Figures from '../../../components/Figures/Figures.svelte';

	const four = [{ label: 'Visitas', value: '1,204' }, { label: 'Registros', value: '86' }, { label: 'Activos', value: '52' }, { label: 'Bajas', value: '3' }];
	const long = [{ label: 'Efectivo', value: '$128,450.00' }, { label: 'Tarjeta', value: '$96,320.50' }, { label: 'Por cobrar', value: '$4,800.00' }];
</script>

<State name="One"><Figures items={four.slice(1, 2)} /></State>
<State name="Two"><Figures items={four.slice(0, 2)} /></State>
<State name="Three"><Figures items={four.slice(0, 3)} /></State>
<State name="Four"><Figures items={four} /></State>
<State name="With change"><Figures items={[{ label: 'Registros', value: '86', change: '12 más que ayer' }, { label: 'Bajas', value: '3', change: '2 menos que ayer' }]} /></State>
<State name="Change with long names"><Figures items={[{ label: 'Registros', value: '$12,480', change: '8 % más que ayer' }, { label: 'Personas que regresaron', value: '46', change: '3 menos que ayer' }, { label: 'Cancelaciones', value: '2', change: 'Igual que ayer' }]} /></State>
<State name="Long values"><Figures items={long} /></State>
<State name="Four long values"><Figures items={['Efectivo', 'Tarjeta', 'Por cobrar', 'Total'].map((label) => ({ label, value: '$1,250,000.00' }))} /></State>
