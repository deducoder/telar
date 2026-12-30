import type { Attempt, Chosen } from '../../attempt';

const at = (hours: number, minutes = 0) => hours * 60 + minutes;
const event = (id: string, title: string, start: number, end: number) => ({ id, title, time: `${Math.floor(start / 60)}:${String(start % 60).padStart(2, '0')}`, start, end });
const week = (many: number) =>
	['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((weekday, i) => ({
		key: weekday,
		weekday,
		date: String(23 + i),
		today: i === 0,
		off: i > 4,
		events: many > 0 && i === 0 ? [event('uno', 'Cita uno', at(10), at(11))] : many > 1 && i === 2 ? [event('dos', 'Cita dos', at(11), at(13))] : []
	}));
const views = [{ value: 'dia', label: 'Día' }, { value: 'semana', label: 'Semana' }, { value: 'mes', label: 'Mes' }];
const noBar = ({ pick }: Chosen) => pick['Barra'] === 'Sin barra' && 'Sin barra no hay control';

export const attempt: Attempt = {
	wide: true,
	tall: 960,
	picks: [
		{ name: 'Barra', prop: 'title, prevLabel, nextLabel, todayLabel', options: [['Con el rango', { title: '23 a 29 de noviembre', prevLabel: 'Semana anterior', nextLabel: 'Semana siguiente', todayLabel: 'Hoy' }], ['Sin barra', {}]] },
		{ name: 'Control de vistas', prop: 'views, viewsLabel, view', options: [['En semana', { views, viewsLabel: 'Vista', view: 'semana' }], ['En día', { views, viewsLabel: 'Vista', view: 'dia' }], ['Sin control', {}]], off: noBar },
		{ name: 'Citas', prop: 'days', options: [['Algunas', { days: week(2) }], ['Una', { days: week(1) }], ['Ninguna', { days: week(0) }]] },
		{ name: 'Empieza', prop: 'startHour', options: [['A las 9', {}], ['A las 8', { startHour: 8 }], ['A las 10', { startHour: 10 }]] },
		{ name: 'Termina', prop: 'endHour', options: [['A las 18', {}], ['A las 15', { endHour: 15 }], ['A las 20', { endHour: 20 }]] },
		{ name: 'Alto de la hora', prop: 'hourHeight', options: [['64', {}], ['48', { hourHeight: 48 }], ['80', { hourHeight: 80 }]] }
	],
	toggles: [],
	make: (props) => ({ label: 'Semana', ...props })
};
