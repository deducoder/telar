import type { Attempt } from '../../attempt';

const PEOPLE = [{ name: 'Ana Ruiz', src: '/ana.jpg' }, { name: 'Luis Mora' }, { name: 'Eva Paz', src: '/eva.jpg' }, { name: 'Óscar Niño' }, { name: 'Sara León' }];
/** The first people, with the label that says how many they are. */
const first = (count: number) => ({ people: PEOPLE.slice(0, count), label: `Participan ${count} personas` });

export const attempt: Attempt = {
	tall: 48,
	picks: [
		{ name: 'Personas', prop: 'people, label', options: [['Cinco', first(5)], ['Cuatro', first(4)], ['Dos', first(2)]] },
		{ name: 'A la vista', prop: 'max', options: [['3', {}], ['2', { max: 2 }], ['5', { max: 5 }]] },
		{ name: 'Tamaño', prop: 'size', options: [['Normal, 48', {}], ['Chico, 32', { size: 'small' }]] }
	],
	toggles: []
};
