<script module lang="ts">
	export const page = { title: 'Detail sheet', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 16.5 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
</script>

<FoundationPage lede="Cómo se arma en el teléfono el detalle de un elemento: una hoja que se lee y se decide, con el lugar, los elementos, el total y sus decisiones.">
	<section data-section="states">
		<h2>States</h2>
		<ul class="rules">
			<li><b>Al abrir.</b> Abre a dos tercios, con la tarjeta marcada detrás. Cabecera: X, título y hora; sin check y sin menú. Rechazar y Aceptar van en dos columnas; una solicitud corta las muestra sin desplazar.</li>
			<li><b>Si es largo.</b> Si el contenido no cabe, se desplaza dentro de la hoja, y la persona puede subirla a altura completa, como cualquier hoja. Unas decisiones al final del contenido aparecen al terminar de leer.</li>
			<li><b>Mientras espera.</b> Al tocar Aceptar la hoja deja de responder al instante; pasados 300 ms, Aceptar muestra el indicador y "Aceptando" (Buttons). Mientras tanto, Rechazar y la X no responden.</li>
			<li><b>Al rechazar.</b> Rechazar pide confirmar con un <code>Dialog</code> encima de la hoja. Volver regresa a la hoja como estaba.</li>
			<li><b>Al decidir.</b> La hoja se cierra, la tarjeta sale de su columna y un toast lo confirma (Toast).</li>
			<li><b>Con una sola acción.</b> Un elemento con una sola acción la lleva al final a todo el ancho. Sin acciones, el contenido termina sin botones.</li>
			<li><b>Las opciones, desde la tarjeta.</b> La hoja de detalle no tiene menú. Las opciones del elemento se abren desde el ⋮ de su tarjeta, en una <code>Sheet</code> con las acciones; lo destructivo va al final y pide confirmar. Una tarjeta sin opciones no lleva ⋮.</li>
		</ul>
	</section>

	<section data-section="rules">
		<h2>Rules</h2>
		<ul class="rules">
			<li><b>Una pieza por tamaño.</b> El detalle de un elemento va en una <code>Sheet</code> en el teléfono, en un <code>Dialog</code> en tableta y en un <code>SidePanel</code> en computadora, con el mismo contenido y las mismas acciones.</li>
			<li><b>Solo se lee.</b> La hoja de detalle no edita nada, así que no lleva check: cierra con la X, deslizando hacia abajo o con Escape.</li>
			<li><b>Un botón a la derecha, cuando mucho.</b> A la derecha de la cabecera va a lo más un botón; en el teléfono, ninguno además de la X. El modo de vista (<code>open_in_full</code>) es del panel, en computadora.</li>
			<li><b>El estado, en la cabeza.</b> El estado va bajo el título: primero en la línea de detalle y centrado con ella, con su símbolo y su nombre, en su tono y sin relleno. Nunca suelto arriba del contenido ni encima de las decisiones: la cabeza dice qué es y en qué va. Si la línea no cabe, el estado queda solo y lo demás baja, sin el punto.</li>
			<li><b>El mismo aire arriba y abajo.</b> 24 bajo la cabeza, 16 entre bloques y 24 antes de las decisiones (<code>t-sheet--detail</code>): nunca más aire abajo que arriba, o el contenido se ve apilado arriba.</li>
			<li><b>Sin menú propio.</b> Las opciones del elemento viven en el ⋮ de su tarjeta o fila; en escritorio el panel conserva su botón de opciones.</li>
			<li><b>Las decisiones, al final.</b> Dos van en dos columnas, la secundaria a la izquierda y la principal a la derecha; una sola, a todo el ancho. El producto elige si se desplazan con el contenido o se quedan fijas en el pie.</li>
			<li><b>También en la tarjeta.</b> Las mismas decisiones siguen en la tarjeta, para decidir sin abrir el detalle.</li>
			<li><b>El lugar se lee.</b> El lugar se lee como información, en pequeño y sin enlaces: dirección, referencia y número; la línea que falta no se escribe, nunca «Sin referencia». Llamar y Ver ubicación van debajo como un par de terciarias del mismo ancho, porque la hoja ya tiene su primaria y su secundaria en sus decisiones; si solo hay una, va a todo el ancho, y sin ninguna queda la información (<code>t-place</code>).</li>
			<li><b>Una decisión a la vez.</b> Ocupada una decisión, la otra y la X no responden hasta que termina. Lo que no se deshace se confirma con un diálogo encima de la hoja, uno a la vez.</li>
		</ul>
		<See items={[{ what: 'El detalle en tableta y computadora', path: 'foundations/desktop-screens', where: 'Desktop screens' }]} />
	</section>
	<See items={[{ what: 'Cómo se ve cada estado de una pieza', path: 'foundations/states', where: 'States' }]} />
</FoundationPage>
