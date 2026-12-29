import type { Attempt, Chosen } from '../../attempt';

const FRONT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23a9bfd0'/%3E%3Cpath fill='%23f3e9d8' d='M16 40h68v44H16z'/%3E%3Cpath fill='%23c8643c' d='M12 24h76l4 18H8z'/%3E%3Cpath fill='%237a5a43' d='M54 52h18v32H54z'/%3E%3C/svg%3E";
const DETAIL = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23d9c3a5'/%3E%3Ccircle cx='50' cy='52' r='36' fill='%23fbf7ef'/%3E%3Ccircle cx='50' cy='52' r='20' fill='%23c8643c'/%3E%3C/svg%3E";
const INSIDE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23b9c7c0'/%3E%3Cpath fill='%23fbf7ef' d='M26 38h44v20q0 18-22 18T26 58z'/%3E%3Cellipse cx='48' cy='38' rx='22' ry='6' fill='%236b4630'/%3E%3C/svg%3E";
const CLIP = 'M720-330q0 104-73 177T470-80q-104 0-177-73t-73-177v-370q0-75 52.5-127.5T400-880q75 0 127.5 52.5T580-700v350q0 46-32 78t-78 32q-46 0-78-32t-32-78v-370h80v370q0 13 8.5 21.5T470-320q13 0 21.5-8.5T500-350v-350q-1-42-29.5-71T400-800q-42 0-71 29t-29 71v370q-1 71 49 120.5T470-160q70 0 119-49.5T640-330v-390h80v390Z';

const contract = { name: 'Contrato de renta 2026.pdf', size: 1_240_000 };
const front = { name: 'Fachada.jpg', size: 3_100_000, image: FRONT };
const detail = { name: 'Detalle.jpg', size: 2_200_000, image: DETAIL };
const inside = { name: 'Interior.jpg', size: 1_800_000, image: INSIDE };

const photo = ({ pick }: Chosen) => pick.Para === 'Una foto';
const alone = (chosen: Chosen) => (photo(chosen) ? 'Una foto va sola' : chosen.on['Solo un botón'] && 'Un botón lleva un archivo');
const empty = ({ pick }: Chosen) => pick.Estado === 'Vacío' || pick.Estado === 'No se acepta';

export const attempt: Attempt = {
	names: { FRONT, DETAIL, INSIDE, CLIP },
	shape: 'Para',
	tall: 300,
	picks: [
		{ name: 'Para', prop: 'photo', options: [['Archivos', {}], ['Una foto', { photo: true }]] },
		{ name: 'Estado', prop: 'files, error', options: [['Vacío', {}], ['Subiendo', { $now: { progress: 40 } }], ['Listo', { $now: {} }], ['Falló', { $now: { error: 'No se subió.' } }], ['No se acepta', { $refused: true }]], only: ({ on }) => (on['Solo un botón'] || !(on['Solo PDF y fotos'] || on['Con un peso máximo']) ? ['Vacío', 'Subiendo', 'Listo', 'Falló'] : undefined) },
		{ name: 'Forma', prop: 'shape, large', options: [['Cuadrada', {}], ['Cuadrada grande', { large: true }], ['Redonda', { shape: 'round' }]], off: (chosen) => !photo(chosen) && 'Solo con una foto', only: ({ on }) => (on['Solo un botón'] ? ['Cuadrada', 'Redonda'] : undefined) }
	],
	toggles: [
		{ name: 'Varios', prop: 'multiple', props: { multiple: true }, off: alone },
		{ name: 'Hasta dos', prop: 'max', props: { max: 2 }, off: (chosen) => alone(chosen) || (!chosen.on.Varios && 'Solo con varios') },
		{ name: 'Zona para soltar', prop: 'dropzone', props: { dropzone: true }, off: (chosen) => (chosen.on['Solo un botón'] ? 'Se suelta en el botón' : !empty(chosen) && (photo(chosen) || !chosen.on.Varios) && 'Solo mientras cabe otro') },
		{ name: 'En cuadrícula', prop: 'grid', props: { grid: true }, off: (chosen) => alone(chosen) || (empty(chosen) && 'Solo con algo elegido') },
		{ name: 'Solo un botón', prop: 'compact', props: { compact: true } },
		{ name: 'Otro ícono', prop: 'icon', props: { icon: CLIP }, off: (chosen) => (!photo(chosen) && !chosen.on['Solo un botón'] ? 'Con una foto o un botón' : !empty(chosen) && 'Solo vacío') },
		{ name: 'Se encuadra', prop: 'crop', props: { crop: true }, off: (chosen) => !(photo(chosen) && chosen.pick.Forma === 'Redonda') && 'Solo en una foto redonda' },
		{ name: 'Ayuda', prop: 'hint', props: { $hint: true }, on: true },
		{ name: 'Solo PDF y fotos', prop: 'accept', props: { $accept: true }, on: true },
		{ name: 'Con un peso máximo', prop: 'maxBytes', props: { maxBytes: 5_000_000 }, on: true },
		{ name: 'Con otras palabras', prop: 'texts', props: { $texts: true }, off: (chosen) => !photo(chosen) && !chosen.on['Solo un botón'] && !chosen.on.Varios && !empty(chosen) && 'Solo mientras cabe otro' },
		{ name: 'Viaja con su formulario', prop: 'name', props: { name: 'documents' } },
		{ name: 'Desactivado', prop: 'disabled, disabledReason', props: { disabled: true, disabledReason: 'Lo sube quien administra el negocio.' } }
	],
	states: {
		control: '.t-file, .t-file-add',
		forms: [
			{ name: 'Archivos', props: { label: 'Documento' } },
			{ name: 'Una foto', props: { label: 'Foto', photo: true }, width: 132 },
			{ name: 'Un botón', props: { label: 'Recibo', compact: true }, width: 72 }
		],
		rows: [
			{ name: 'Vacío' },
			{ name: 'Señalado', held: 'is-hover' },
			{ name: 'Presionado', held: 'is-active' },
			{ name: 'Foco', held: 'is-focus' },
			{ name: 'Al arrastrar encima', held: 'is-drop' },
			{ name: 'Subiendo', props: { files: [{ ...front, progress: 40 }] } },
			{ name: 'Listo', props: { files: [front] } },
			{ name: 'Falló', props: { files: [{ ...front, error: 'No se subió.' }] } },
			{ name: 'Desactivado', props: { disabled: true } }
		]
	},
	make: ({ $now: now, $refused: refused, $hint: hint, $accept: accept, $texts: texts, ...props }) => {
		const { photo, compact, multiple, grid, maxBytes } = props;
		const kinds = accept ? (photo ? 'JPG o PNG' : 'PDF o foto') : photo ? 'Cualquier foto' : 'Cualquier archivo';
		const accepts = `${kinds}${maxBytes ? `, hasta 5 MB${multiple ? ' cada uno' : ''}` : ''}.`;
		const chosen = photo ? [detail] : grid ? (multiple ? [front, inside] : [front]) : multiple ? [contract, front] : [contract];
		const another = photo ? { add: 'Poner', anotherPhoto: 'Cambiarla' } : compact ? { anotherFile: 'Cambiarlo' } : multiple ? { chooseMany: 'Buscar archivos', add: 'Sumar' } : { choose: 'Buscar archivo' };
		return {
			label: photo ? 'Foto principal' : multiple ? 'Documentos' : 'Contrato',
			...props,
			...(compact ? { row: true } : {}),
			...(hint ? { hint: accepts } : {}),
			...(accept ? { accept: photo ? 'image/jpeg,image/png' : 'application/pdf,image/*' } : {}),
			...(refused ? { error: `«Video.mov» no se puede usar. ${accepts}` } : {}),
			...(texts ? { texts: another } : {}),
			// The last one is the one that changes: the others are already there
			...(now ? { files: chosen.map((one, at) => (at === chosen.length - 1 ? { ...one, ...now } : one)) } : {})
		};
	}
};
