<script module lang="ts">
	export const page = { title: 'Motion', group: 'Foundations', family: 'Forma y movimiento', order: 10 };
</script>

<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
	import Figure from '../../foundations/Figure.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import Moves from '../../foundations/Moves.svelte';
	import TokenValue from '../../foundations/TokenValue.svelte';
	import { curves, durations, motionFamilies, motionMoments, motionRows, piecesWith, reduced, tokens, type MotionKind, type MotionRule } from '../../foundations/foundations';
	import { deprecations, parseChangelog } from '../../changelog';
	import ChangeLine from '../../ChangeLine.svelte';
	import log from '../../../../../CHANGELOG.md?raw';

	const less = new MediaQuery('prefers-reduced-motion: reduce');
	// The headings of the families and of the moments, written here so the index of the manual reads them (`sections.ts`). They
	// carry no number: no family comes before another
	const families = [
		{ id: 'already-there', title: 'En su lugar' },
		{ id: 'appears', title: 'Aparece' },
		{ id: 'transforms', title: 'Se transforma' },
		{ id: 'points', title: 'Señala' },
		{ id: 'waits', title: 'Espera' }
	];
	const moments = [
		{ id: 'touch', title: 'Toque' },
		{ id: 'drag', title: 'Arrastre' }
	];
	const familyOf = (id: string) => motionFamilies.find((one) => one.id === id)!;
	const momentOf = (id: string) => motionMoments.find((one) => one.id === id)!;
	// A token that goes away says so on its card, as its line of the changelog says
	const going = deprecations(parseChangelog(log).versions);
	const rule = reduced(tokens);
	// The principles are the canvas'; the curves, the durations and the limits are read from the tokens
	const principles: [string, string][] = [
		['Solo transform y opacidad', 'Lo que se mueve cambia transform, opacity o un recorte. Nunca se anima alto, ancho, padding, gap ni max-width: obligan a recalcular la pantalla en cada frame. Las excepciones son dos: el lugar que se abre en medio de la página para los campos de una opción o el error de un interruptor, que empuja lo de abajo, y el trazado de un icono de una pareja preparada (Transformación de icono), que no mueve nada de la pantalla.'],
		['El texto no se escala', 'Lo que lleva texto no cambia de tamaño al animarse ni rebota: se descubre con un recorte, se desvanece o se desliza. La única excepción es el scale al presionar un botón, que regresa sin rebote.'],
		['Sin cruzar un borde que se mueve', 'Lo que se desvanece termina antes de que un borde que se mueve lo alcance, y lo que se descubre ya está ahí cuando el borde pasa. Todo arranca al mismo tiempo, sin esperas; la única espera es la secuencia de un patrón (Patterns), que escalona la entrada de un texto detrás de otro.'],
		['Lo que sube no deja hueco', 'Una superficie que puede pasarse de su lugar sigue por debajo de su borde con su mismo fondo. Nunca se ve un corte recto con el contenido de abajo.'],
		['Entra frenando, sale acelerando', 'Lo que llega usa --ease-out; lo que se va usa --ease-in y se va más rápido de lo que llegó. La hoja del teléfono, que recorre más, sale con --motion-exit y --ease-exit: arranca suave igual, pero termina a la mitad de velocidad.'],
		['Estirarse al viajar', 'Un indicador que viaja entre opciones mueve sus dos bordes por separado: el de adelante sale primero y el de atrás lo alcanza 60 ms después, cada uno con --spring.'],
		['Rebote solo con la mano', 'Lo que la persona mueve directamente llega con --spring: soltar una hoja, el pulgar del switch, los indicadores. Lo que aparece por su cuenta (toast, diálogo, menú) no rebota.'],
		['Anticipar es presionar', 'Al presionar, el botón se hunde y el pulgar del switch se estira hacia donde va. Nunca se toma impulso antes de actuar, porque hace esperar.'],
		['Nace de donde viene', 'El menú llega entero, 8 px desde su botón; el diálogo llega subiendo 8 px; la hoja sube desde abajo; el aviso nace de su ícono. Lo que llega se va por el mismo camino, más rápido. La sombra llega cuando la forma está completa.'],
		['Se puede interrumpir', 'Lo que puede ir y volver usa transiciones, que se invierten desde donde van. Una hoja arrastrada sale desde donde la soltaste. Si la sueltas cerca, regresa con --motion-slide y --spring. Un patrón al que un toque interrumpe se detiene y la pieza queda en el último estado pedido, sin esperar.']
	];
	// The patterns are the ones of a sheet that changes its content; every time and curve they name is a token
	const patterns: [string, string][] = [
		['Cambio de contenido', 'Cuándo usarlo: cuando la persona entra a una sección o regresa, o pasa a otra pestaña de Tabs, y la pieza se queda donde está. Lo que se va sale con --motion-fast y --ease-in, desplazándose --move-reveal hacia el lado contrario; solo después entra lo nuevo con --motion-base y --ease-out, desde el lado de donde viene. El texto no cambia de tamaño.'],
		['Texto en secuencia', 'Cuándo usarlo: cuando cambian a la vez un título y su subtítulo. Entra primero el título y, --motion-stagger después, el subtítulo, con el mismo movimiento, la misma duración y la misma curva. Dos entradas, no más.'],
		['Transformación de icono', 'Cuándo usarlo: cuando dos iconos son una sola cosa que cambia de estado, como la X de la hoja que se vuelve flecha al entrar a una sección. Solo una pareja preparada y revisada: tres barras del mismo grosor, sin deformarse, que en los extremos son los iconos de Material Symbols tal cual. Cualquier otra pareja cambia con un desvanecimiento.'],
		['Entrada y salida de una acción', 'Cuándo usarlo: cuando una acción aparece o desaparece de un lugar fijo, como la de la esquina superior derecha de la hoja o el ícono del botón que cambia de modo. Entra con opacidad y una escala corta, con --motion-base y --ease-out, y sale igual, con --motion-fast y --ease-in; la que permanece no se anima ni se mueve. Es un icono y no texto, así que puede cambiar de tamaño.']
	];
	const slide = durations(tokens).find((one) => one.name === 'motion-slide')!;
	// A curve and a duration are told next to their movement; the other tokens, on their cards
	const product = motionRows(tokens, 'product');
	const told = (name: string) => product.find((one) => one.token === `--${name}`)!;
	const curveRows = curves(tokens).map((one) => ({ ...told(one.name), name: one.name, curve: one.name, duration: 'motion-slide' }));
	const durationRows = durations(tokens).map((one) => ({ ...told(one.name), name: one.name, curve: 'ease-out', duration: one.name }));
	const moved = [...curveRows, ...durationRows].map((one) => one.token);
	const groups = [
		{ title: 'Product tokens', rows: product.filter((one) => !moved.includes(one.token)), lede: '' },
		{ title: 'Editorial tokens', rows: motionRows(tokens, 'editorial'), lede: 'Solo en páginas editoriales y sitios.' }
	];
</script>

<!-- A family or a moment: its figure in the card of the manual, and its rules with a short title, as every rule of the manual -->
{#snippet spec(kind: MotionKind, rules: MotionRule[])}
	<div class="grid">
		<article class="card"><Figure {kind} /></article>
	</div>
	<ol class="rules" data-rules>
		{#each rules as [title, text] (title)}
			<li><b>{title}</b><span><ChangeLine line={text} /></span></li>
		{/each}
	</ol>
{/snippet}


<FoundationPage lede="El movimiento guía la mirada hacia la acción y mejora lo que ya está visible. Nunca agrega contenido ni se exhibe. En productos nada pasa de {tokens.motion.maxProduct.replace('ms', ' ms')}. Lo que llega frena, lo que se va acelera, y solo lo que mueve la mano rebota.">
	<section data-families>
		<h2>Families</h2>
		<p>Cada pieza está en una sola familia, según cómo aparece: la familia dice cómo entra y cómo sale. Lo que hace bajo el dedo son sus momentos, que se leen después y valen igual en todas las familias.</p>
		{#each families as head, i (head.id)}
			{@const family = familyOf(head.id)}
			<section data-family={family.id}>
				<h3>{families[i].title}</h3>
				<p>{family.what}</p>
				{@render spec(family.id, family.rules)}
				<ul class="tiles" data-pieces>
					{#each family.pieces as one (one.piece)}
						<li><b>{one.name}</b><span><code>{one.piece}</code>{' · '}{one.moments.length ? one.moments.join(' y ') : 'Sin momentos'}{#if one.note}{' · '}{one.note}{/if}</span></li>
					{/each}
				</ul>
			</section>
		{/each}
	</section>

	<section data-moments>
		<h2>Moments</h2>
		<p>Lo que hace una pieza bajo el dedo. Las reglas de cada momento valen igual en todas las familias; cada pieza dice qué momentos tiene.</p>
		{#each moments as head, i (head.id)}
			{@const moment = momentOf(head.id)}
			<section data-moment={moment.id}>
				<h3>{moments[i].title}</h3>
				<p>{moment.what}</p>
				{@render spec(moment.id, moment.rules)}
				<ul class="tiles" data-moment-pieces>
					{#each piecesWith(moment.name) as one (one.piece)}
						<li><b>{one.name}</b><span><code>{one.piece}</code></span></li>
					{/each}
				</ul>
			</section>
		{/each}
	</section>

	<section>
		<h2>Curves</h2>
		<p>Presiona Mover para comparar las cuatro curvas con la misma duración (<code>--motion-slide</code>, {slide.value}).</p>
		<Modes name="curves">
			{#snippet children()}
				<Moves rows={curveRows} />
			{/snippet}
		</Modes>
		<p class="status" data-reduced={less.current}>
			{#if less.current}
				Movimiento reducido activo: el desplazamiento es {rule.move}, toda duración es de {rule.ms} ms, no hay rebote y el cambio se ve como un desvanecimiento.
			{:else}
				Movimiento reducido inactivo.
			{/if}
		</p>
	</section>

	<section>
		<h2>Durations</h2>
		<p>Las cuatro duraciones con <code>--ease-out</code>: el estado de un control, el cambio pequeño, la salida de una hoja y el viaje largo.</p>
		<Modes name="durations">
			{#snippet children()}
				<Moves rows={durationRows} />
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>Principles</h2>
		<ol class="rules" data-principles>
			{#each principles as [name, says] (name)}
				<li><b>{name}</b><span>{says}</span></li>
			{/each}
		</ol>
	</section>

	<section>
		<h2>Patterns</h2>
		<p>Cuatro movimientos pequeños de una hoja que cambia de contenido. Se ven al entrar a una sección de la hoja y al regresar, nunca al abrirla, y cada uno cumple los principios de arriba.</p>
		<ol class="rules" data-patterns>
			{#each patterns as [name, says] (name)}
				<li><b>{name}</b><span>{says}</span></li>
			{/each}
		</ol>
		<ol class="rules" data-pattern-rules>
			<li><b>Solo tras una acción</b><span>Un patrón se reproduce porque la persona tocó algo, nunca al abrir la pieza ni por su cuenta.</span></li>
			<li><b>Sin bucle</b><span>Cada patrón ocurre una vez y termina; ninguno se repite ni espera una orden para seguir.</span></li>
			<li><b>Dos tiempos de entrada</b><span>Como máximo entran dos cosas, una detrás de la otra, y la secuencia completa dura alrededor de 400 ms.</span></li>
			<li><b>Una pareja de iconos preparada</b><span>La transformación de icono es solo de una pareja que se dibujó y se revisó. Las demás parejas cambian con un desvanecimiento, y los iconos siguen siendo de Material Symbols.</span></li>
			<li><b>Un toque se atiende de inmediato</b><span>Si la persona toca durante un patrón, este se detiene y la pieza queda en el último estado que pidió. Con movimiento reducido solo hay desvanecimiento: ningún desplazamiento ni cambio de forma.</span></li>
		</ol>
	</section>

	{#each groups as group (group.title)}
		<section>
			<h2>{group.title}</h2>
			{#if group.lede}<p>{group.lede}</p>{/if}
			<ul class="tiles tokens">
				{#each group.rows as row (row.token)}
					<li data-motion={row.token}>
						<code>{row.token}</code>
						<TokenValue value={row.value} />
						{#if row.usage}<span>{row.usage}</span>{/if}
						{#if going.has(row.token)}<span class="going" data-deprecated>Obsoleto: <ChangeLine line={going.get(row.token)!} /></span>{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/each}

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Movimiento reducido</b><span>Con <code>prefers-reduced-motion</code> los desplazamientos pasan a {rule.move} y las duraciones a {rule.ms} ms; el rebote y el estiramiento desaparecen. Nada se anima en bucle.</span></li>
			<li><b>Solo con tokens</b><span>Toda transición usa uno de estos tokens; ninguna duración ni curva se escribe a mano.</span></li>
		</ol>
	</section>
	<See items={[{ what: 'Cómo se ve cada estado de una pieza', path: 'foundations/states', where: 'States' }]} />
</FoundationPage>

<style>
	.tokens span.going {
		color: var(--text);
	}
	.tokens span {
		color: var(--text-muted);
	}
	.status {
		margin: 0;
		color: var(--text-muted);
	}
</style>
