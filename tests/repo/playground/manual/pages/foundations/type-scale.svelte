<script module lang="ts">
	export const page = { title: 'Type scale', group: 'Foundations', family: 'Tipografía', order: 6 };
</script>

<script lang="ts">
	import ColorPage from '../../color/ColorPage.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import Sample from '../../foundations/Sample.svelte';
	import { scales, sizeOf, tokens } from '../../foundations/foundations';

	// The samples and the uses are the canvas'; the names, the sizes, the weights and the phone sizes are read from the tokens
	const texts: Record<string, string> = {
		'screen-title': 'Configuración',
		'section-title': 'Datos de la cuenta',
		'group-title': 'Horario',
		text: 'Escribe el nombre como quieres que se vea',
		'text-small': 'Tu perfil aún no está completo',
		label: 'Correo electrónico',
		caption: 'Lo verán las personas que visiten tu página',
		figure: '$1,250.00',
		display: 'Hecho a mano',
		'display-italic': 'Hecho a mano',
		title: 'Servicios',
		heading: 'Nombre de tarjeta',
		subtitle: 'Título de tarjeta',
		body: 'Cuéntanos qué necesitas y te respondemos hoy.',
		small: 'Hecho en San Cristóbal',
		table: 'Servicio mensual',
		'table-head': 'Columna',
		code: 'npm run build'
	};
	const uses: Record<string, string> = {
		'screen-title': 'Título de pantalla.',
		'section-title': 'Título de hoja, aviso y sección.',
		'group-title': 'Título de grupo dentro de una sección.',
		text: 'Texto, campos y botones.',
		'text-small': 'Avisos, pastillas, filas secundarias.',
		label: 'Etiqueta de campo.',
		caption: 'Notas, ayuda, subtítulo de hoja.',
		figure: 'Cifra destacada: precio, total, contador. 500 con tabular-nums; destaca por peso, no por tamaño.',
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
		interface: { title: 'Interface scale', lede: 'Títulos en --font-title, todo lo demás en --font-text. Así un producto cambia el par sin tocar la escala.' },
		editorial: { title: 'Editorial scale', lede: 'Un solo peso, Regular, todo en serif. Entre paréntesis, el tamaño en móvil.' },
		data: { title: 'Data', lede: '' }
	};
	const compared = ['screen-title', 'section-title', 'text', 'caption', 'figure', 'title', 'body'];
	const all = scales(tokens).flatMap((scale) => scale.styles);
</script>

<ColorPage lede="Dos escalas. La de interfaz es la de todos los productos. La editorial es para páginas de lectura y sitios. La jerarquía la da el tamaño, no el peso.">
	{#each scales(tokens) as scale (scale.name)}
		<section>
			<h2>{heads[scale.name].title}</h2>
			{#if heads[scale.name].lede}<p>{heads[scale.name].lede}</p>{/if}
			<div class="scroll">
				<table>
					<thead>
						<tr><th>Style</th><th>Sample</th><th>Size</th><th>Use</th></tr>
					</thead>
					<tbody>
						{#each scale.styles as style (style.name)}
							<tr data-style={style.name}>
								<td><code>{style.name}</code></td>
								<td class="sampled"><Sample {style} text={texts[style.name]} /></td>
								<td class="size"><span data-size>{sizeOf(style)}</span>{#if style.mobile}<small> ({style.mobile})</small>{/if}</td>
								<td>{uses[style.name]}{#if style.name === 'body'} Máximo {tokens.type.readingMeasure.characters} caracteres por línea.{/if}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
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
			<li><b>Nada bajo 13 px</b><span>Nada por debajo de {tokens.type.minSize.replace('px', ' px')}. Las etiquetas de {tokens.type.minSize.replace('px', ' px')} también pasan 4.5:1.</span></li>
			<li><b>Líneas de 62</b><span>Cuerpo de lectura: máximo {tokens.type.readingMeasure.characters} caracteres por línea.</span></li>
			<li><b>Sin puntos suspensivos</b><span>Ningún texto se corta con puntos suspensivos; crece hacia abajo. Excepción: el toast.</span></li>
		</ol>
	</section>
</ColorPage>

<style>
	.sampled {
		min-width: 200px;
	}
	.size {
		white-space: nowrap;
	}
</style>
