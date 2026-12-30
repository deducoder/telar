<script module lang="ts">
	export const page = { title: 'Type scale', group: 'Foundations', family: 'Tipografía', order: 6 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import Sample from '../../foundations/Sample.svelte';
	import { scales, sizeOf, tokens } from '../../foundations/foundations';

	// The samples and the uses are the canvas'; the names, the sizes, the weights and the phone sizes are read from the tokens
	const texts: Record<string, string> = {
		'screen-title': 'Configuración',
		'section-title': 'Datos de la cuenta',
		'group-title': 'Horario',
		'item-title': 'Lunes a viernes',
		'group-name': 'Catálogo',
		text: 'Escribe el nombre como quieres que se vea',
		'text-small': 'Tu perfil aún no está completo',
		caption: 'Lo verán las personas que visiten tu página',
		figure: '$1,250.00',
		display: 'Hecho a mano',
		'display-italic': 'Hecho a mano',
		title: 'Servicios',
		heading: 'Nombre de tarjeta',
		subtitle: 'Título de tarjeta',
		body: 'Cuéntanos qué necesitas y te respondemos hoy.',
		small: 'Hecho en Chiapas',
		table: 'Servicio mensual',
		'table-head': 'Columna',
		code: 'npm run build'
	};
	const uses: Record<string, string> = {
		'screen-title': 'Título de pantalla.',
		'section-title': 'Título de lo que se abre: hoja, diálogo, panel lateral. También el de una pantalla vacía.',
		'group-title': 'Título de sección y de grupo de opciones.',
		'item-title': 'Título de tarjeta y de lo que se despliega.',
		'group-name': 'Nombre de un grupo de un menú o de una lista. En gris.',
		text: 'Texto, campos y botones.',
		'text-small': 'Etiqueta de un campo, texto bajo un título, avisos y pastillas.',
		caption: 'Ayuda, error, segunda línea de una fila, estados y barra de pestañas.',
		figure: 'Cifra destacada: precio, total, contador. Con tabular-nums.',
		display: 'Titular principal, una vez por página.',
		'display-italic': 'El mismo titular en itálica completa; solo titular y cierre.',
		title: 'Título de sección.',
		heading: 'Paso entre title y subtitle.',
		subtitle: 'Título de tarjeta y texto sobre un bloque de color.',
		body: 'Cuerpo de lectura.',
		small: 'Notas y pies de foto dentro del contenido.',
		table: 'Celdas de tabla.',
		'table-head': 'Encabezado de columna, sobre surface-alt.',
		code: 'Bloques y fragmentos de código.'
	};
	const heads: Record<string, { title: string; lede: string }> = {
		interface: { title: 'Interface scale', lede: 'Nueve estilos para todo texto de un componente. La serif va solo en el título de la vista.' },
		editorial: { title: 'Editorial scale', lede: 'Un solo peso, Regular, todo en serif. Entre paréntesis, el tamaño en móvil.' },
		data: { title: 'Data', lede: '' }
	};
	const compared = ['screen-title', 'section-title', 'text', 'caption', 'figure', 'title', 'body'];
	const all = scales(tokens).flatMap((scale) => scale.styles);
</script>

<FoundationPage lede="Dos escalas. La de interfaz es la de todos los productos. La editorial es para páginas de lectura y sitios. La jerarquía la da el tamaño; los títulos de adentro se distinguen además con peso 500.">
	{#each scales(tokens) as scale (scale.name)}
		<section>
			<h2>{heads[scale.name].title}</h2>
			{#if heads[scale.name].lede}<p>{heads[scale.name].lede}</p>{/if}
			<div class="grid">
				{#each scale.styles as style (style.name)}
					<article class="card" data-style={style.name}>
						<div class="demo" class:head={style.name === 'table-head'}><Sample {style} text={texts[style.name]} /></div>
						<div class="about">
							<span class="meta"><code>{style.name}</code> <b><span data-size>{sizeOf(style)}</span>{#if style.mobile}<small>{` (${style.mobile})`}</small>{/if}{#if style.desktop}<small>{` (${style.desktop} en computadora)`}</small>{/if}</b></span>
							<p data-use>{uses[style.name]}</p>
						</div>
					</article>
				{/each}
			</div>
			{#if scale.name === 'interface'}
				<See items={[{ what: 'Cómo cambia un producto el par de familias', path: 'foundations/typography', where: 'Typography' }]} />
			{/if}
		</section>
	{/each}

	<section>
		<h2>Themes</h2>
		<p>La escala no cambia entre temas: solo cambian <code>text</code> y <code>text-muted</code>.</p>
		<Modes name="themes">
			{#snippet children()}
				{#each compared as name (name)}
					<Sample style={all.find((style) => style.name === name)!} text={texts[name]} />
				{/each}
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Interfaz por defecto</b><span>Un producto usa la escala de interfaz. La editorial entra solo en páginas de lectura (sitio, ayuda, legales largos).</span></li>
			<li><b>Solo estos nueve estilos</b><span>Cada texto de un componente usa uno de los nueve, según lo que es y no según su nivel de encabezado. Si un texto de Telar usa otro tamaño, una prueba falla y dice cuál.</span></li>
			<li><b>La página que se lee es aparte</b><span>Una pantalla que se usa tiene una sola serif por vista. Una página que se lee, como este manual, usa la escala editorial: sus títulos van todos en serif.</span></li>
			<li><b>Nada bajo {tokens.type.minSize.replace('px', ' px')}</b><span>Nada por debajo de {tokens.type.minSize.replace('px', ' px')}. Solo los nombres de la barra de pestañas bajan uno, con cinco lugares en el teléfono más angosto.</span></li>
			<li><b>Líneas de {tokens.type.readingMeasure.characters}</b><span>Cuerpo de lectura: máximo {tokens.type.readingMeasure.characters} caracteres por línea.</span></li>
		</ol>
		<See items={[{ what: 'El contraste que piden las etiquetas y el texto que no se corta', path: 'foundations/accessibility', where: 'Accessibility' }]} />
	</section>
	<See items={[{ what: 'Cómo se ve cada estado de una pieza', path: 'foundations/states', where: 'States' }]} />
</FoundationPage>

<style>
	.demo {
		display: flex;
		align-items: center;
		min-height: 96px;
		min-width: 0;
		padding: 16px;
		border-radius: 22px;
		border: 1px solid var(--line);
	}
	.demo.head {
		background: var(--surface-alt);
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 4px 12px;
	}
	.meta b {
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.meta small {
		font-weight: 400;
		color: var(--text-muted);
	}
</style>
