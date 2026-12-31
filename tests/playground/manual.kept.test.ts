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
	surfaces: ['Una tarjeta habla de una sola cosa.', 'Sin alto fijo.', 'Elige una de dos.', 'Todas iguales.', 'Una tarjeta va sin flecha.', 'Nada más se toca.', 'Un título que se entienda solo.', 'Solo el espacio separa.', 'Un bloque que agrupa.', 'Solo pesa el total.', 'Dos botones, no más.', 'Decir que no, sin rojo.', 'Sin pendientes, sin botones.', 'El toque, en el botón.', 'Nunca del color de la tarjeta.'],
	dialog: ['También se oye.', 'La que confirma, a la derecha.', 'Cabecera y pie, a la vista.', 'El foco llega solo.', 'El producto puede detenerlo.', 'La hoja es del teléfono.', 'Una pregunta y sus salidas.'],
	disclosure: ['Un título con chevron.', 'Solo para lo que se consulta poco.', 'El conteo siempre se ve.', 'Se toca el título completo.', 'Empieza cerrada.', 'Al final, sin interrumpir.'],
	'menus-and-dialogs': ['Siempre entero.', 'Las opciones, del mismo lado.', 'También al mantener un enlace.', 'La esquina de una pieza simple.', 'La cabecera de siempre.', 'Eliminar, aparte.', 'Se cierra como toda hoja.', 'En desktop, un menú.', 'Nunca una hoja sobre otra hoja.', 'Tres formas de cerrar.', 'Nunca del color del menú.'],
	sheets: ['El producto llena las zonas.', 'Cabecera y pie, a la vista.', 'Un solo formulario.', 'El contenido decide la altura.', 'El contexto sigue a la vista.', 'Completa si falta alto.', 'La misma hoja, más alta.', 'Cabecera y pie, fijos.', 'Desplazar no la sube.', 'El teclado sí la sube.', 'Después, como estaba.', 'La X pasa a ser flecha.', 'La misma altura.', 'La hoja espera como estaba.', 'Listo regresa, Guardar termina.', 'Nunca al primer toque.', 'No se queda a la vista.', 'Cancelar no cambia nada.', 'También sin JavaScript.', 'Salir, paso a paso.', 'El velo cierra toda la hoja.', 'Jalar cierra, no regresa.', 'Desde completa, primero baja.', 'Regresar no borra nada.', 'Nada se pierde sin avisar.', 'De vuelta a lo escrito.', 'Tres niveles como tope.', 'El producto decide las acciones.', 'El botón cambia de nombre.', 'Guardar espera un cambio.', 'Lo demás, en su fila.', 'En consulta, una sola acción.', 'Eliminar, lejos de Guardar.', 'Los switches ya aplican.', 'Nunca una encima de otra.', 'Un corte limpio.', 'Se toma de arriba.', 'Nada se mueve detrás.', 'Cada tamaño, su pieza.'],
	'side-panel': ['Más angosto si falta espacio.', 'No se cierra solo.', 'De vuelta a donde estaba.', 'La navegación le hace lugar.', 'El panel es de la computadora.', 'La pregunta va encima.'],
	'command-palette': ['Enlace o acción.', 'El producto la abre.', 'Lo reciente no se pierde.', 'Un solo atajo por pantalla.', 'Lista aunque no se vea.', 'Sin abrumar.', 'Que se sepa qué hace.', 'El producto ordena los grupos.', 'Los recientes no se mezclan.'],
	breadcrumbs: ['El inicio es opcional.', 'La actual no se toca.', 'La flecha es de las filas.', 'Nombres cortos arriba.', 'Los mismos niveles.', 'Enlaces solo en pantalla ancha.', 'Una página, siempre su ruta.', 'Completa, sin recortes.', 'Una ruta por página.', 'También se oye.', 'Cambia en dos tiempos.'],
	navigation: ['Solo entre páginas hermanas.', 'Tocar el marcado también sirve.', 'Fuera de ellos, nada marcado.', 'Vistas que no llenan el historial.', 'No tapan lo último.', 'Regresar, siempre a la mano.', 'Completa, solo si hace falta.', 'Flecha y equis son distintas.', 'Los botones, de un mismo tipo.', 'El destino actual se nota.', 'Lugares, no acciones.', 'La pestaña actual también responde.', 'Conteo de lo que te espera.', 'Opaca y con su espacio.', 'Un título a la vez.', 'El título se lee completo.', 'Sin selección, no hay barra.', 'Cuenta, total y un verbo.', 'Un solo primario.', 'El resumen aparta su lugar.', 'Apagada, explica por qué.', 'En lugar del botón de bloque.'],
	'on-this-page': ['El avance pide la posición.', 'No es un botón.', 'También dice la ruta.', 'Enlaces solo en pantalla ancha.', 'La marcada siempre se ve.', 'Una subsección no tiene pastilla.', 'También sin JavaScript.', 'No compite con la lectura.', 'Todos los grupos de un vistazo.', 'La página abierta se marca.', 'El nombre lleva, la flecha pliega.', 'No es para una app.', 'El riel, a la derecha.', 'Sale sola de la página.', 'La barra la pega el producto.', 'Las pastillas se pegan solas.', 'El título queda a la vista.', 'Con barra superior, ajústala.', 'Al cerrar, regresa el foco.', 'Un nombre largo pasa a dos líneas.', 'Sin secciones, no hay barra.', 'Una forma por pantalla.', 'Más alta en el teléfono.', 'Una sola sección abierta a la vez.'],
	pagination: ['Las flechas no se mueven.', 'El producto da las direcciones.', 'Enlaces, no botones.', 'Con una sola, nada.', 'En los extremos se apaga.', 'Decide su lugar, no la pantalla.', 'De una en una.', 'Los textos son tuyos.', 'Se oye dónde estás.', 'Si no existe, la más cercana.'],
	steps: ['Color solo en el paso actual.', 'El detalle, en una línea.', 'El rojo no es un aviso.', 'Un aviso no solo informa.', 'Di cómo continuar.', 'En horizontal, nombres cortos.', 'En horizontal no se ve el detalle.', 'Compacta, va sola.', 'Nadie llena los pasos.', 'Nombra el paso, no el avance.', 'Manda solo lo que aplica.', 'No es un medidor.', 'También se oye en orden.'],
	'tab-screen': ['Lo que abre sigue en su pestaña.', 'En escritorio, junto al título.', 'La flecha es un enlace.', 'El espacio lo pone Telar.', 'Si todo cabe, nada se mueve.', 'Llega con su marco.', 'Un marco para todas.', 'Una pantalla, escrita una vez.', 'Crear vive en la cabecera.', 'Se desplaza la página.', 'Nada pasa nítido debajo.'],
	tabs: ['De dos a cuatro pestañas.', 'Siempre en un renglón.', 'Primero la más usada.', 'Lo que se compara, junto.', 'Los pasos no son pestañas.'],
	desktop: ['Recogida dice lo mismo.', 'El ícono dice qué hará.', 'El producto elige.', 'El pie es del producto.'],
	footer: ['Se lee por apartados.', 'La fecha va primero.', 'Angosto, para leer.', 'Un pie por pantalla.', 'Un bloque dentro de los márgenes.', 'Solo datos que existen.', 'Enlaces sin línea.', 'La franja no cambia.'],
};

it.each(Object.entries(HAD))('says every rule that %s had before it was tried with its controls', (name, rules) => {
	const text = JSON.stringify(pages[`./manual/docs/${name}.ts`]);
	expect(rules.filter((rule) => !text.includes(`<b>${rule}</b>`))).toEqual([]);
});

/** What a page said in a caption or a sentence that left with an example, by the page that says it. */
const SAID: [page: string, what: RegExp][] = [
	['breadcrumbs', /Arriba de su título, desde 1024 de ancho/],
	['navigation', /Sigue las medidas de Layout/],
	['sheets', /de dónde viene, escribe tu cabecera/]
];

it.each(SAID)('says in %s what an example that left said: %s', (name, what) => {
	expect(JSON.stringify(pages[`./manual/docs/${name}.ts`])).toMatch(what);
});
