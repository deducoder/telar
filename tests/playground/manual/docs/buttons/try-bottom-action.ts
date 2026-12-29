import type { Attempt, Chosen } from '../../attempt';

const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
const off = ({ on }: Chosen) => on.Desactivada && 'Desactivada no responde';

export const attempt: Attempt = {
	names: { CHECK },
	screen: 412,
	picks: [],
	toggles: [
		{ name: 'Enlace', prop: 'href', props: { href: '#seleccion' }, on: true },
		{ name: 'Con ícono', prop: 'icon', props: { icon: CHECK } },
		{ name: 'Quieta', prop: 'quiet', props: { quiet: true }, off },
		{ name: 'Esperando', prop: 'busy, busyLabel', props: { busy: true }, off },
		{ name: 'Desactivada', prop: 'disabled', props: { disabled: true } }
	],
	make: (props) => ({
		label: props.quiet ? 'Cerrado ahora · ver selección' : props.href ? 'Ver selección · 3 elementos' : 'Enviar',
		...props,
		...(props.busy ? { busyLabel: props.href ? 'Abriendo' : 'Enviando' } : {})
	})
};
