<script module lang="ts">
	export const page = { title: 'Screens and order', group: 'Foundations', family: 'Pantallas y accesibilidad', order: 14 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
</script>

<FoundationPage lede="Qué es cada pieza de un producto para quien lo usa (página, hoja, sección o diálogo), dónde van sus acciones y sus avisos, y en qué orden va lo que muestra una pantalla. Las reglas se probaron contra las pantallas de un producto real antes de decidirlas.">
	<section data-section="kinds">
		<h2>Page, sheet, section or dialog</h2>
		<ul class="rules">
			<li><b>Página.</b> Un lugar principal de la app. Se llega a él desde la barra de pestañas en el teléfono o desde la navegación lateral en la computadora. A él se vuelve y lo que guarda sigue ahí.</li>
			<li><b>Hoja.</b> Una tarea sobre el lugar donde estás: el lugar se sigue viendo detrás y, al cerrarla, sigues donde estabas. Una sola acción principal; nunca otra hoja encima. Es del teléfono: en tableta y computadora, el producto elige un diálogo o un panel lateral.</li>
			<li><b>Sección.</b> Un paso dentro de la tarea de una hoja. Ocupa la misma hoja y su flecha regresa al paso anterior, sin cerrar la tarea.</li>
			<li><b>Diálogo.</b> Una pregunta que detiene todo y hay que contestar antes de seguir, como confirmar algo que no se deshace. En tableta y computadora, también una tarea corta con campos.</li>
			<li><b>¿Regresas o vuelves?</b> Si al terminar regresas a donde estabas, es hoja. Si es un lugar principal al que se vuelve, es página.</li>
			<li><b>La dirección no decide.</b> Una hoja también puede tener su propia dirección, para el botón de atrás y para compartir, y abrirse desde varios lugares sin dejar de ser hoja.</li>
			<li><b>Cambiar de pestaña.</b> Cambiar de pestaña es un paso corto de lado: vas a otro lugar del mismo nivel, y la barra se queda donde está.</li>
			<li><b>Una tarea encima.</b> Una tarea encima sube desde abajo: la hoja llega sobre el lugar, que se sigue viendo detrás, y al cerrarla baja por donde llegó.</li>
			<li><b>Un paso más adentro.</b> Un paso más adentro de la tarea pasa dentro de la misma hoja, que no se mueve: primero sale lo que había y después entra lo nuevo, con un tramo corto desde la derecha; al regresar, al revés.</li>
		</ul>
		<See items={[{ what: 'Las pantallas de un mismo flujo', path: 'foundations/screen-flows', where: 'Screen flows' }]} />
	</section>

	<section data-section="rows">
		<h2>A row opens a sheet</h2>
		<ul class="rules">
			<li><b>Siempre una hoja.</b> En el teléfono, una fila siempre abre una hoja, nunca una página: la página es un lugar principal, y lo que se abre desde una fila es una tarea sobre ese lugar.</li>
			<li><b>El detalle, según el tamaño.</b> El detalle de un elemento va en hoja en el teléfono, en diálogo en tableta y en panel lateral en computadora.</li>
			<li><b>Hasta tres secciones.</b> Lo que sigue dentro de la hoja son secciones, hasta tres niveles debajo de la hoja, con una confirmación encima si hace falta. Una cuarta sección no se abre: las tres siguen como estaban.</li>
			<li><b>Lo que abre su propia sección.</b> Lo que abre su propia sección, como recortar una foto o elegir de una lista de más de seis opciones, va en la hoja o, a lo más, en su segunda sección.</li>
			<li><b>Cómo se sale de cada una.</b> La hoja lleva su X. Cada sección lleva su flecha, y su subtítulo dice de dónde viene. Todas tienen la altura de la hoja.</li>
		</ul>
	</section>

	<section data-section="options">
		<h2>Options live in the row</h2>
		<ul class="rules">
			<li><b>Tocar la fila.</b> Tocar la fila abre la hoja para editar el elemento.</li>
			<li><b>Lo demás, en su menú.</b> Lo demás que se puede hacer con el elemento está en el menú de su fila: en el teléfono es una <code>Sheet</code> con las acciones y en escritorio un <code>Menu</code>; el producto elige cuál monta.</li>
			<li><b>Sin menú en la hoja.</b> La hoja de edición no lleva menú.</li>
		</ul>
	</section>

	<section data-section="places">
		<h2>Where each action goes</h2>
		<ul class="rules">
			<li><b>En el pie.</b> Lo que decide el producto, siempre a la vista: la acción que termina la hoja u otra sobre todo el elemento, como Guardar o Eliminar.</li>
			<li><b>Arriba a la derecha, el check.</b> Solo en la cabecera que dibuja Telar, hasta la v0.16.0: la acción que termina la hoja, como Guardar, Crear o Listo. Su nombre accesible es el verbo.</li>
			<li><b>Arriba a la izquierda.</b> Salir: cerrar con la X o regresar con la flecha.</li>
			<li><b>Arriba a la derecha, sin check.</b> Una sola acción sobre lo que la hoja muestra, en una hoja de consulta, como Compartir.</li>
			<li><b>En el menú de la fila.</b> Acciones sobre todo el elemento que no son el fin de la hoja, como Duplicar, Compartir, Ocultar o Eliminar. La destructiva va al final, separada.</li>
			<li><b>En el cuerpo, en su fila.</b> Acciones sobre una parte del elemento, como quitar una opción con un botón de ícono de peligro.</li>
			<li><b>Al final del contenido.</b> Acciones sobre todo el elemento, en su hoja de edición, como Eliminar. Se desplazan con el contenido; la que debe verse siempre va en el pie.</li>
			<li><b>Encima, un diálogo.</b> Confirmar lo que no se deshace, como «¿Eliminar este elemento?», después de elegirlo en el menú de la fila o al final de la hoja.</li>
		</ul>
	</section>

	<section data-section="buttons">
		<h2>How many buttons</h2>
		<ul class="rules">
			<li><b>Primaria.</b> Una, como máximo, por pantalla u hoja: el siguiente paso. Si no hay uno claro, no hay primaria.</li>
			<li><b>Secundaria.</b> Una, como máximo, y solo junto a la primaria: la otra respuesta de la misma decisión. Forman el par.</li>
			<li><b>Terciaria.</b> Las que hagan falta, de dos en dos como máximo por fila: acciones sobre un dato (llamar, ver ubicación) o la otra respuesta cuando ya hay una secundaria en pantalla. Con más de dos juntas, una lista de acciones o un menú.</li>
			<li><b>De ícono, en la cabecera.</b> Una sola, o una pastilla de dos: a la izquierda, lo de más valor; a la derecha, la alternativa.</li>
			<li><b>De ícono, en una tarjeta.</b> Una: los ajustes de la cosa misma (tarjeta de resumen).</li>
			<li><b>En una hoja con decisiones.</b> Por ejemplo, una primaria y una secundaria en ellas, y un par de terciarias para actuar sobre el lugar.</li>
			<li><b>Juntos, iguales.</b> Botones juntos siempre miden lo mismo.</li>
		</ul>
	</section>

	<section data-section="create">
		<h2>Create in the header</h2>
		<ul class="rules">
			<li><b>En la cabecera.</b> Crear va en la cabecera de la pestaña, a la izquierda de la pastilla (<code>t-headpill</code>), o solo si no hay alternativa: en <code>TabScreen</code>, con <code>actions</code>.</li>
			<li><b>Con buscar.</b> Crear y buscar comparten la pastilla, con crear a la izquierda.</li>
		</ul>
	</section>

	<section data-section="notices">
		<h2>Notices</h2>
		<ul class="rules">
			<li><b>Según su alcance.</b> Lo que afecta a toda la pantalla va arriba del contenido; lo de una sección, al inicio de esa sección.</li>
			<li><b>Los controles no se mueven.</b> Los controles fijos no se mueven. Lo que se usa a cada rato (el selector de estados, los filtros) va siempre bajo el título. Los avisos que aparecen y desaparecen van debajo de esos controles, nunca encima, para no empujarlos.</li>
			<li><b>El aviso no repite.</b> El aviso no repite al control. Si un ajuste está en un estado que importa, por ejemplo algo en pausa, un aviso lo dice y lleva la acción que va al lugar donde se cambia (Notice con acción, 07 Feedback); el control vive en la hoja de ajustes, no al lado del aviso.</li>
			<li><b>Un aviso nunca flota.</b> El toast, arriba, solo cuenta el resultado de algo que hiciste; lo que cambia lo que ves (un total, un precio) es aviso, porque hay que poder releerlo.</li>
			<li><b>Un tema, un lugar.</b> Un mismo asunto (por ejemplo, los avisos en el teléfono) vive siempre en el mismo lugar y con la misma forma, sin importar su estado.</li>
		</ul>
	</section>

	<section data-section="order">
		<h2>Order and grouping</h2>
		<ul class="rules">
			<li><b>Orden por trabajo.</b> Primero lo que espera una acción ahora, luego lo que se usa seguido, luego la configuración y, al final y plegado, lo que se consulta poco (04c Disclosure). Lo destructivo vive en el menú.</li>
			<li><b>Agrupar por objeto.</b> Juntas las cosas que hablan del mismo objeto o cambian juntas. El título de la sección nombra el objeto. Más de siete, se parte o es su propia pantalla.</li>
			<li><b>Un orden declarado.</b> Cada lista dice su orden: tiempo, alfabético o el que eligió quien la administra. Nunca como salga.</li>
			<li><b>Las pestañas.</b> La tab bar lleva a los 3 a 5 lugares que se visitan cada semana (06 Navigation).</li>
			<li><b>Lo que configura un lugar.</b> Lo que configura un lugar cuelga de él. Si una pestaña solo configura a otra, es una pantalla bajo esa otra, con su entrada donde se usa.</li>
		</ul>
	</section>

	<section data-section="cards">
		<h2>Photo cards in a screen</h2>
		<ul class="rules">
			<li><b>De mayor a menor.</b> Una pantalla que empuja elementos va en este orden: grande, destacadas y base. Cada nivel es opcional.</li>
			<li><b>Una sola forma por sección.</b> Una sección usa una sola forma y un solo tamaño.</li>
		</ul>
	</section>

	<section data-section="empty">
		<h2>Empty tab screen</h2>
		<ul class="rules">
			<li><b>Centrado en lo libre.</b> En una pantalla de pestaña, el vacío de una lista se centra solo en el espacio entre los filtros y la barra de abajo: es el último bloque del contenido y toma el aire de arriba y de abajo por igual.</li>
			<li><b>Una sola primaria.</b> Su botón es la única primaria de la pantalla: crear en la cabecera va como botón de ícono.</li>
			<li><b>En un teléfono bajo.</b> Se compacta: sin ícono y con menos aire, con el mensaje y el botón a la vista. Donde no cabe centrado, se va el ícono antes que el botón: nunca el botón tapado por la barra.</li>
		</ul>
	</section>

	<section data-section="locked">
		<h2>Locked row in a screen</h2>
		<ul class="rules">
			<li><b>En su pestaña.</b> La pestaña existe; arriba va la fila y abajo, el estado vacío de la pantalla.</li>
			<li><b>En los ajustes.</b> La misma fila va debajo del grupo del plan, como la acción de esa sección.</li>
		</ul>
	</section>

	<section data-section="settings">
		<h2>Settings</h2>
		<ul class="rules">
			<li><b>Una hoja por lugar.</b> Los ajustes de un lugar viven en su hoja de ajustes, que se abre con un botón de icono (<code>tune</code>) a la derecha del título de la pantalla de pestaña, del mismo tipo que cerrar y regresar, siempre en ese lugar (Navigation, Header).</li>
			<li><b>La hoja de siempre.</b> Es la hoja de Sheets sin cambios: expandida si no cabe, cerrar a la izquierda, "Ajustes de …" con el lugar como subtítulo, secciones con su nombre afuera y Guardar en la cabecera.</li>
			<li><b>Donde cambia algo.</b> Cada ajuste vive donde cambia algo. Un ajuste que solo cambia cómo funciona un lugar vive en la hoja de ajustes de ese lugar, no en la pantalla ni en los ajustes generales. Los ajustes generales guardan solo lo que toca a todo el producto. Ningún ajuste está en dos lugares.</li>
			<li><b>Un solo renglón.</b> Una sola medida de renglón dentro de un grupo, sea switch (Lists) o renglón que navega (Sheets): texto a 16 del borde, 12 arriba y abajo, 16 px. Así un ajuste con switch y uno que abre algo se leen con el mismo peso.</li>
			<li><b>Listas como sección.</b> Lo que tiene su propia lista abre como sección de la hoja (Sheets, Section), nunca como otra hoja.</li>
			<li><b>Solo switches, sin Guardar.</b> Excepción: una hoja de ajustes hecha solo de switches no lleva Guardar. Cada switch aplica al tocar (Selection), la hoja cierra con X y una línea de ayuda lo dice ("Los cambios se aplican al tocar."). Si la hoja mezcla switches y campos, los switches siguen aplicando al tocar y Guardar guarda solo los campos (Sheets).</li>
		</ul>
	</section>
</FoundationPage>
