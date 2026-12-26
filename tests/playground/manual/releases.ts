/** The day each version was released, by its title in `CHANGELOG.md`. The version in development has none until its release. */
export const dates: Record<string, string> = {
	'v0.15.0': '2026-12-26',
	'v0.14.0': '2026-12-22',
	'v0.13.0': '2026-12-20',
	'v0.12.2': '2026-12-16',
	'v0.12.1': '2026-12-16',
	'v0.12.0': '2026-12-14',
	'v0.11.0': '2026-12-13',
	'v0.10.0': '2026-12-03',
	'v0.9.0': '2026-11-30',
	'v0.8.0': '2026-11-29',
	'v0.7.0': '2026-11-24',
	'v0.6.1': '2026-11-23',
	'v0.6.0': '2026-11-23',
	'v0.5.1': '2026-11-22',
	'v0.5.0': '2026-11-21',
	'v0.4.0': '2026-11-21',
	'v0.3.0': '2026-11-20',
	'v0.2.2': '2026-11-20',
	'v0.2.1': '2026-11-20',
	'v0.2.0': '2026-11-20',
	'v0.1.0': '2026-11-20'
};

export interface Release {
	version: string;
	/** What it brings, in a few words. */
	title: string;
	summary: string;
}

/** The last five versions that bring something new, from the newest, as the Start page tells them. Every detail is in `CHANGELOG.md`; the ones that only fix are only there. */
export const releases: Release[] = [
	{
		version: '0.15.0',
		title: 'Los campos y las piezas que faltaban',
		summary: 'Field, DatePicker, Autocomplete, Steps, Tabs y más. Dialog, Sheet y SidePanel ahora tienen cabecera, contenido y pie libres.'
	},
	{
		version: '0.14.0',
		title: 'Cambiar de modo, sin saltos',
		summary: 'Pasar de claro a oscuro es un solo movimiento, y una hoja abre hasta tres secciones, una después de otra.'
	},
	{
		version: '0.13.0',
		title: 'Una sola forma de moverse',
		summary: 'Los menús, los avisos, las hojas y las listas comparten sus transiciones. Lo que se quita de una lista deja su lugar para deshacerlo.'
	},
	{
		version: '0.12.0',
		title: 'Lo que un producto tenía que parchar',
		summary: 'Páginas con flecha atrás, tarjetas sin foto, filas que se deslizan y un stepper que se detiene en su límite.'
	},
	{
		version: '0.11.0',
		title: 'Formularios que viajan sin JavaScript',
		summary: 'La foto, los rangos y las listas se envían con su formulario, y la página se queda quieta bajo las capas.'
	}
];
