import { expect, it } from 'vitest';
import type { Docs } from './manual/docs/types';

const pages = import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' });

/** The rules that each page had before it started with an example to try, by their name: a new presentation says all of them, wherever they go. */
const HAD: Record<string, string[]> = {
	badges: ['No depende del color.', 'Tres variantes no llevan icono.', 'El mismo símbolo en los avisos.', 'La forma manda.', 'Un mismo trazo.', 'Una forma por lista.', 'Nada compite con el título.', 'Una fila de lectura, igual.', 'El principio es fila o tarjeta.', 'El relleno, para lo suelto.', 'El símbolo también tiene nombre.', 'Siempre en el mismo lugar.'],
	figures: ['Cuatro como tope.', 'Que se sepa de qué son.', 'El formato lo pones tú.', 'Cifras, no frases.', 'El cambio se explica.'],
	images: ['Toda imagen con significado lleva texto alternativo.', 'No se pone texto sobre una foto.', 'Los botones suben un nivel.', 'También en palabras.', 'Los tintes son de ejemplo.', 'Subir es otra pieza.'],
	'line-items': ['Dos maneras de quitar.', 'Su sección ya lo dice.', 'La cantidad no se pierde.', 'Igual que las demás.', 'Solo el bote.', 'Después resiste.', 'También las no disponibles.', 'Vuelve como su lugar.', 'Nada de abajo se mueve.', 'Un cambio más tranquilo.', 'El precio es de la línea.', 'Leer, juntas; ajustar, sueltas.', 'La cantidad cambia de lugar.', 'Chico, pero fácil de tocar.', 'Quitar en 1 no pregunta.', 'Una abierta a la vez.', 'Hacia abajo, se desplaza.', 'También con el teclado.', 'Deslizar ya confirma.', 'En una tarjeta, la corta.'],
	'locked-row': ['Candado, título y detalle.', 'Nombra lo que se obtiene.', 'Lo bloqueado no se dibuja apagado.', 'Una sola por pantalla.', 'Un solo color.', 'Tocarla abre la hoja del plan.', 'Solo para quien decide.', 'También sin candado.'],
	meter: ['La barra necesita su número.', 'Que se lea que está lleno.', 'Lleno es un límite.', 'Di cómo tener más.'],
	'page-dots': ['El punto largo es el actual.', 'Se cambia deslizando.', 'Solo donde hacen falta.', 'El punto actual cambia de forma.', 'Se mueve quien la desliza.'],
	'qr-code': ['Siempre oscuro sobre claro.', 'Que se oiga para qué es.', 'M en pantalla, H impreso.', 'Telar no pone la leyenda.', 'En rejilla, la chica.', 'Cuadritos que la cámara lee.', 'Una ñ cuenta doble o más.', 'Más largo, con un enlace.', 'Lo que no cabe, no sale.'],
	'time-left': ['El tiempo también se oye.', 'Antes de empezar, otra insignia.', 'El tiempo, sin acento.'],
	feedback: ['El tono es el del estado.', 'El anillo, solo en un botón.', 'El color no basta.', 'El mismo símbolo en todos.', 'Lo que actúa, igual al enlace.', 'Primero lo que pasó.', 'El icono sigue al título.'],
	progress: ['Sin máximo, son 100.', 'El número no basta.', 'El error, muy corto.', 'El nombre lo explica.', 'Un avance de verdad.', 'Siempre es una barra.', 'El color nunca va solo.', 'El final no se oye.'],
	toast: ['Nada lo tapa.', 'El tono no va en el fondo.', 'Solo se abre.', 'Se va más rápido.', 'Nada alrededor se mueve.', 'Mantener presionado lo detiene.', 'Deslizar hacia arriba lo quita.', 'Nunca se encoge.', 'Se va donde lo sueltas.', 'Si no llega, regresa.', 'Confirma, no explica.', 'Una línea basta.', 'Lo importante se queda.', 'Un solo toast a la vez.', 'Se deshace en su lugar.', 'Arriba y a su medida.', 'Quitarlo solo lo adelanta.', 'Menos movimiento, sin abrirse.', 'En escritorio no hay gestos.', 'El gesto es un atajo.'],
};

it.each(Object.entries(HAD))('says every rule that %s had before it was tried with its controls', (name, rules) => {
	const text = JSON.stringify(pages[`./manual/docs/${name}.ts`]);
	expect(rules.filter((rule) => !text.includes(`<b>${rule}</b>`))).toEqual([]);
});
