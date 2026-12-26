/** The cities of the examples of Autocomplete, and what its list says of them. */
export const cities = [
	'Aguascalientes', 'Campeche', 'Cancún', 'Chihuahua', 'Ciudad de México', 'Comitán', 'Cuernavaca', 'Culiacán', 'Durango', 'Guadalajara', 'Guanajuato', 'Hermosillo', 'La Paz', 'León', 'Mérida', 'Monterrey',
	'Morelia', 'Oaxaca', 'Puebla', 'Querétaro', 'San José del Cabo', 'San Juan Chamula', 'San Luis Potosí', 'San Miguel de Allende', 'Tapachula', 'Tepic', 'Tijuana', 'Toluca', 'Tuxtla Gutiérrez', 'Veracruz', 'Villahermosa', 'Zacatecas'
].map((label) => ({ value: label, label }));

export const texts = {
	emptyLabel: (text: string) => `No hay ciudades con «${text}». Revisa cómo está escrita.`,
	countLabel: (count: number) => (count === 1 ? '1 ciudad' : `${count} ciudades`),
	clearLabel: 'Quitar la ciudad'
};
