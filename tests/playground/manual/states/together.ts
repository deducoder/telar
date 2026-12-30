import TryButton from '../docs/buttons/try-button.svelte';
import TryChip from '../docs/chip/try-chip.svelte';
import TryField from '../docs/field/try-field.svelte';
import type { StateName } from './states';

const button = { component: TryButton, control: '.t-btn' };
const chip = { component: TryChip, control: 'button' };
const field = { component: TryField, control: '.t-input' };
const tonal = { variant: 'tonal', small: true };
const code = { label: 'Código', value: 'MURAL' };
const wrong = { ...code, error: 'Ya venció.', submitted: true };

interface Look {
	component: any;
	control: string;
	props: Record<string, unknown>;
	held?: string;
}
/** Two states and both at once: one hides the other (`wins`), or the two are seen. */
export const together: { a: StateName; b: StateName; wins?: StateName; says: string; looks: [Look, Look, Look] }[] = [
	{ a: 'Señalado', b: 'Apagado', wins: 'Apagado', says: 'No responde, así que el puntero no cambia nada.', looks: [{ ...button, props: tonal, held: 'is-hover' }, { ...button, props: { ...tonal, disabled: true } }, { ...button, props: { ...tonal, disabled: true }, held: 'is-hover' }] },
	{ a: 'Presionado', b: 'Esperando', wins: 'Esperando', says: 'Ya te oyó: tocarlo otra vez no hace nada.', looks: [{ ...button, props: tonal, held: 'is-active' }, { ...button, props: { ...tonal, busy: true } }, { ...button, props: { ...tonal, busy: true }, held: 'is-active' }] },
	{ a: 'Revisando', b: 'Error', wins: 'Error', says: 'Primero va lo que hay que corregir.', looks: [{ ...field, props: { ...code, checking: 'Revisando…' } }, { ...field, props: wrong }, { ...field, props: { ...wrong, checking: 'Revisando…' } }] },
	{ a: 'Elegido', b: 'Señalado', says: 'El gris del puntero va sobre el azul.', looks: [{ ...chip, props: { label: 'Hoy', pressed: true } }, { ...chip, props: { label: 'Hoy' }, held: 'is-hover' }, { ...chip, props: { label: 'Hoy', pressed: true }, held: 'is-hover' }] },
	{ a: 'Error', b: 'Foco', says: 'El anillo sale, y es rojo.', looks: [{ ...field, props: wrong }, { ...field, props: code, held: 'is-focus' }, { ...field, props: wrong, held: 'is-focus' }] },
	{ a: 'Elegido', b: 'Apagado', says: 'Sigue puesto, a la mitad.', looks: [{ ...chip, props: { label: 'Hoy', pressed: true } }, { ...chip, props: { label: 'Hoy', disabled: true } }, { ...chip, props: { label: 'Hoy', pressed: true, disabled: true } }] }
];
/** What the order says, from the strongest: the first one hides the next. */
export const orders: { of: string; states: StateName[] }[] = [
	{ of: 'Cómo responde una pieza', states: ['Apagado', 'Esperando', 'Presionado', 'Señalado'] },
	{ of: 'Lo que contesta un campo', states: ['Error', 'Revisando', 'Comprobado'] }
];
