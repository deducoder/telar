/** The four states of the interface: the word and the icon each one is always shown with, so none depends on its color. */
export const states = [
	{ name: 'danger', label: 'Peligro', use: 'Errores y borrar.', icon: 'M480-80 80-480l400-400 400 400L480-80Zm-40-360h80v-240h-80v240Zm40 140q17 0 28-12t12-28q0-17-12-28t-28-12q-17 0-28 12t-12 28q0 16 12 28t28 12Z' },
	{ name: 'success', label: 'Éxito', use: 'Confirmaciones.', icon: 'm424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-166 0-283-117T80-480q0-166 117-283t283-117q166 0 283 117t117 283q0 166-117 283T480-80Z' },
	{ name: 'warning', label: 'Advertencia', use: 'Un estado que se espera o se resuelve (bloqueo, cuenta desactivada).', icon: 'm40-120 440-760 440 760H40Zm440-120q17 0 28-12t12-28q0-17-12-28t-28-12q-17 0-28 12t-12 28q0 16 12 28t28 12Zm-40-120h80v-200h-80v200Z' },
	{ name: 'info', label: 'Información', use: 'Avisos y toasts informativos. Nunca una acción.', icon: 'M440-280h80v-240h-80v240Zm40-320q17 0 28-12t12-28q0-17-12-28t-28-12q-17 0-28 12t-12 28q0 16 12 28t28 12Zm0 520q-166 0-283-117T80-480q0-166 117-283t283-117q166 0 283 117t117 283q0 166-117 283T480-80Z' }
];
