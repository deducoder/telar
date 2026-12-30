import source from '../../../../tokens/tokens.json';

/** The states of a piece in the order the manual tells them, with the name every page gives them. */
export const stateNames = ['Reposo', 'Señalado', 'Presionado', 'Elegido', 'Foco', 'Esperando', 'Apagado', 'Revisando', 'Comprobado', 'Error'] as const;
export type StateName = (typeof stateNames)[number];

const written = Object.fromEntries(source.states.amounts.map(({ name, value }) => [name, value]));
/** An amount of the states as a person reads it, from the tokens: `6 %`. */
export function amountOf(name: string): string {
	const value = written[name];
	if (value === undefined) throw new Error(`tokens.json has no state amount ${name}`);
	return typeof value === 'number' ? `${value * 100} %` : value.replace('%', ' %');
}
const { width, offset } = source.states.focus;
const ring = { width: width.replace('px', ''), offset: offset.replace('px', '') };

/** What each state means to who sees it, and what it changes in the piece. */
export const states: Record<StateName, { means: string; changes: string }> = {
	Reposo: { means: 'Se puede usar.', changes: 'La pieza como es. Todo lo demás se suma a esto.' },
	Señalado: { means: 'El puntero está encima.', changes: `Suma ${amountOf('hover')} del color del texto a lo que tenga. Con el dedo no pasa nada. A un enlace le sale su línea.` },
	Presionado: { means: 'Lo estás tocando, o abrió algo que sigue abierto.', changes: `Suma ${amountOf('press')}. Un botón también se encoge un poco. A un enlace se le oscurece el texto.` },
	Elegido: { means: 'Es lo que está puesto.', changes: `Azul: un velo de ${amountOf('selected')}, o la casilla y el interruptor llenos. Señalarlo y presionarlo se suman encima.` },
	Foco: { means: 'Aquí está el teclado.', changes: `Un anillo de ${ring.width} a ${ring.offset} de la pieza, sin tocar su fondo ni su color. Azul; rojo en lo que quita algo y en el error, verde en lo comprobado.` },
	Esperando: { means: 'Ya te oyó y trabaja.', changes: 'Conserva su color y su foco, y su texto dice qué espera. Nunca se ve apagado.' },
	Apagado: { means: 'Ahora no se puede.', changes: `La misma pieza al ${amountOf('disabled')}, y no responde. Un campo, una fila o una opción conservan su texto legible, en gris, con la razón.` },
	Revisando: { means: 'El producto comprueba lo que escribiste.', changes: 'El borde no cambia. La ayuda dice qué revisa, con su símbolo girando.' },
	Comprobado: { means: 'Se comprobó algo que no podías saber, como que un código sirve.', changes: 'Borde verde, con su símbolo y su texto. Se va al volver a escribir.' },
	Error: { means: 'Hay algo que corregir.', changes: 'Borde rojo, con su símbolo y su texto que dice qué hacer. Nunca solo el color.' }
};
