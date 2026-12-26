import type { Status } from '../../../components/shared/status';

/** How each status is named to a person: the page of the statuses shows these names and the search finds it by them. */
export const statusNames: Record<Status, string> = { done: 'Hecho', running: 'En curso', waiting: 'En espera', scheduled: 'Programado', paused: 'En pausa', failed: 'Falló', attention: 'Requiere atención', disabled: 'Desactivado' };
