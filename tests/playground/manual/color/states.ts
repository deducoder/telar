import { STATUS_SYMBOLS } from '../../../../components/shared/status';

/** The four states of the interface: the word and the icon each one is always shown with, so none depends on its color. */
export const states = [
	{ name: 'danger', label: 'Peligro', use: 'Errores y borrar.', icon: STATUS_SYMBOLS.failed.shapes[0].d! },
	{ name: 'success', label: 'Éxito', use: 'Confirmaciones.', icon: STATUS_SYMBOLS.done.shapes[0].d! },
	{ name: 'warning', label: 'Advertencia', use: 'Un estado que se espera o se resuelve (bloqueo, cuenta desactivada).', icon: STATUS_SYMBOLS.attention.shapes[0].d! },
	{ name: 'info', label: 'Información', use: 'Avisos y toasts informativos. Nunca una acción.', icon: 'M440-280h80v-240h-80v240Zm40-320q17 0 28-12t12-28q0-17-12-28t-28-12q-17 0-28 12t-12 28q0 16 12 28t28 12Zm0 520q-166 0-283-117T80-480q0-166 117-283t283-117q166 0 283 117t117 283q0 166-117 283T480-80Z' }
];
