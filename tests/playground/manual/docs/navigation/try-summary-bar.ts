import type { Attempt, Chosen } from '../../attempt';

const off = ({ on }: Chosen) => !on['Con selección'] && 'Sin selección no sale';

export const attempt: Attempt = {
	screen: 180,
	wide: true,
	picks: [
		{ name: 'Resumen', prop: 'title, detail', options: [['Con total', { title: '2 elementos', detail: '$145.00' }], ['Cifras grandes', { title: '128 elementos', detail: '$12,345.50' }], ['Sin total', { title: '2 elementos' }]], off },
		{ name: 'Acción', prop: 'actionLabel', options: [['Continuar', { actionLabel: 'Continuar' }], ['Ver selección', { actionLabel: 'Ver selección' }]], off }
	],
	toggles: [
		{ name: 'Con selección', prop: 'visible', props: { visible: true }, on: true },
		{ name: 'Apagada', prop: 'disabled, disabledReason', props: { disabled: true, disabledReason: 'Cerrado · abre a las 9:00' }, off },
		{ name: 'Sobre la barra de pestañas', prop: 'withTabBar', props: { withTabBar: true }, off }
	],
	make: (props) => ({ visible: false, title: '2 elementos', actionLabel: 'Continuar', ...props })
};
