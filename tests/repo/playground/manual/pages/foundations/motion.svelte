<script module lang="ts">
	export const page = { title: 'Motion', group: 'Foundations', family: 'Forma y movimiento', order: 10 };
</script>

<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import Moves from '../../foundations/Moves.svelte';
	import TokenValue from '../../foundations/TokenValue.svelte';
	import { curves, durations, motionFamilies, motionMoments, motionRows, piecesWith, reduced, tokens } from '../../foundations/foundations';
	import Sortable from '../../../../../../components/Sortable/Sortable.svelte';
	import { deprecations, inline, parseChangelog } from '../../changelog';
	import log from '../../../../../../CHANGELOG.md?raw';
	import Button from '../../../../../../components/Button/Button.svelte';
	import Menu from '../../../../../../components/Menu/Menu.svelte';
	import Disclosure from '../../../../../../components/Disclosure/Disclosure.svelte';
	import OptionGroup from '../../../../../../components/OptionGroup/OptionGroup.svelte';

	const less = new MediaQuery('prefers-reduced-motion: reduce');
	// A token that goes away says so on its card, as its line of the changelog says
	const going = deprecations(parseChangelog(log).versions);
	// The live example of Señala: a group whose indicator travels when the choice changes
	let size = $state('m');
	// The live example of Arrastre: a list that makes room for the row being dragged
	let order = $state([
		{ id: 'one', label: 'Elemento uno' },
		{ id: 'two', label: 'Elemento dos' },
		{ id: 'three', label: 'Elemento tres' }
	]);
	const MORE = 'M240-400q-33 0-56.5-23.5T160-480q0-33 23.5-56.5T240-560q33 0 56.5 23.5T320-480q0 33-23.5 56.5T240-400Zm240 0q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm240 0q-33 0-56.5-23.5T640-480q0-33 23.5-56.5T720-560q33 0 56.5 23.5T800-480q0 33-23.5 56.5T720-400Z';
	const rule = reduced(tokens);
	// The principles are the canvas'; the curves, the durations and the limits are read from the tokens
	const principles: [string, string][] = [
		['Solo transform y opacidad', 'Lo que se mueve cambia transform, opacity o un recorte. Nunca se anima alto, ancho, padding, gap ni max-width: obligan a recalcular la pantalla en cada frame. La única excepción es el trazado de un icono de una pareja preparada (Transformación de icono), que no mueve nada de la pantalla.'],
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
		['Cambio de contenido', 'Cuándo usarlo: cuando la persona entra a una sección o regresa y la pieza se queda donde está. Lo que se va sale con --motion-fast y --ease-in, desplazándose --move-reveal hacia el lado contrario; solo después entra lo nuevo con --motion-base y --ease-out, desde el lado de donde viene. El texto no cambia de tamaño.'],
		['Texto en secuencia', 'Cuándo usarlo: cuando cambian a la vez un título y su subtítulo. Entra primero el título y, --motion-stagger después, el subtítulo, con el mismo movimiento, la misma duración y la misma curva. Dos entradas, no más.'],
		['Transformación de icono', 'Cuándo usarlo: cuando dos iconos son una sola cosa que cambia de estado, como la X de la hoja que se vuelve flecha al entrar a una sección. Solo una pareja preparada y revisada: tres barras del mismo grosor, sin deformarse, que en los extremos son los iconos de Material Symbols tal cual. Cualquier otra pareja cambia con un desvanecimiento.'],
		['Entrada y salida de una acción', 'Cuándo usarlo: cuando una acción aparece o desaparece de un lugar fijo, como la de la esquina superior derecha de la hoja. Entra y sale con opacidad y una escala corta, con --motion-fast; la que permanece no se anima ni se mueve. Es un icono y no texto, así que puede cambiar de tamaño.']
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

{#snippet say(text: string)}{#each inline(text) as piece, i (i)}{#if 'code' in piece}<code>{piece.code}</code>{:else}{piece.text}{/if}{/each}{/snippet}

<FoundationPage lede="El movimiento guía la mirada hacia la acción y mejora lo que ya está visible. Nunca agrega contenido ni se exhibe. En productos nada pasa de {tokens.motion.maxProduct.replace('ms', ' ms')}. Lo que llega frena, lo que se va acelera, y solo lo que mueve la mano rebota.">
	<section data-families>
		<h2>Families</h2>
		<p>Cada pieza está en una sola familia, según cómo aparece: la familia dice cómo entra y cómo sale. Lo que hace bajo el dedo son sus momentos, que se leen después y valen igual en todas las familias.</p>
		{#each motionFamilies as family (family.id)}
			<section class="family" data-family={family.id}>
				<h3>{family.n} · {family.name}</h3>
				<p>{family.what}</p>
				<ol class="rules" data-rules>
					{#each family.rules as rule (rule)}
						<li><span>{@render say(rule)}</span></li>
					{/each}
				</ol>
				<div class="example" data-example>
					{#if family.id === 'already-there'}
						<Button variant="secondary">Presiona y mantén</Button>
						<button type="button" class="t-swatch" style="background:var(--accent)" aria-label="Color de la marca"></button>
					{:else if family.id === 'appears'}
						<Menu label="Más opciones" triggerClass="t-iconbtn" items={[{ value: 'edit', label: 'Editar' }, { value: 'share', label: 'Compartir' }]}>
							{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={MORE} /></svg>{/snippet}
						</Menu>
					{:else if family.id === 'transforms'}
						<Disclosure title="Ábrela y ciérrala">
							<p>Lo de adentro llega entero cuando el borde ya pasó.</p>
						</Disclosure>
					{:else if family.id === 'points'}
						<OptionGroup label="Tamaño" bind:value={size} options={[{ value: 's', label: 'Chico' }, { value: 'm', label: 'Mediano' }, { value: 'l', label: 'Grande' }]} />
					{:else}
						<span class="t-skel t-skel--line" style="width:160px"></span>
						<Button busy busyLabel="Guardando">Guardar</Button>
					{/if}
				</div>
				<table class="pieces" data-pieces>
					<thead><tr><th>Pieza</th><th>Componente o clase</th><th>Momentos</th></tr></thead>
					<tbody>
						{#each family.pieces as one (one.piece)}
							<tr><td>{one.name}{#if one.note}<small> {one.note}</small>{/if}</td><td><code>{one.piece}</code></td><td>{one.moments.length ? one.moments.join(' y ') : 'Ninguno'}</td></tr>
						{/each}
					</tbody>
				</table>
			</section>
		{/each}
	</section>

	<section data-moments>
		<h2>Moments</h2>
		<p>Lo que hace una pieza bajo el dedo. Las reglas de cada momento valen igual en todas las familias; cada pieza dice qué momentos tiene.</p>
		{#each motionMoments as moment, i (moment.id)}
			<section class="family" data-moment={moment.id}>
				<h3>{'AB'[i]} · {moment.name}</h3>
				<p>{moment.what}</p>
				<ol class="rules" data-rules>
					{#each moment.rules as rule (rule)}
						<li><span>{@render say(rule)}</span></li>
					{/each}
				</ol>
				<div class="example" data-example>
					{#if moment.id === 'touch'}
						<Button>Presiona y mantén</Button>
						<Button variant="secondary">Secundario</Button>
					{:else}
						<div class="sortable">
							<Sortable items={order} moveLabel="Mover" help="Arrastra por el asa para ordenar" announce={(item, position, total) => `${item.label}, posición ${position} de ${total}`} onreorder={(next) => (order = next)} />
						</div>
					{/if}
				</div>
				<p class="who" data-moment-pieces>
					{#each piecesWith(moment.name) as one, j (one.piece)}{j ? ', ' : ''}<code>{one.piece}</code>{/each}
				</p>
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
						{#if going.has(row.token)}<span class="going" data-deprecated>Obsoleto: {@render say(going.get(row.token)!)}</span>{/if}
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
</FoundationPage>

<style>
	.family {
		display: grid;
		gap: 12px;
		margin-top: 24px;
	}
	.family h3 {
		margin: 0;
		font: 400 20px/28px var(--font-title);
	}
	.family > p {
		margin: 0;
		color: var(--text-muted);
	}
	.example {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
		padding: 16px;
		border-radius: var(--radius-card);
		background: var(--surface-2, var(--surface));
	}
	.example > :global(.t-disc-s) {
		flex: 1;
		min-width: min(100%, 280px);
	}
	.sortable {
		flex: 1;
		min-width: min(100%, 280px);
	}
	.tokens span.going {
		color: var(--text);
	}
	.who {
		margin: 0;
		color: var(--text-muted);
	}
	.pieces {
		width: 100%;
		border-collapse: collapse;
		font: 400 14px/20px var(--font-text);
	}
	.pieces :is(th, td) {
		padding: 8px 12px 8px 0;
		text-align: left;
		border-bottom: 1px solid var(--line);
		vertical-align: top;
	}
	.pieces small {
		color: var(--text-muted);
	}
	.tokens span {
		color: var(--text-muted);
	}
	.status {
		margin: 0;
		color: var(--text-muted);
	}
</style>
