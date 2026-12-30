<script module lang="ts">
	export const page = { title: 'Color roles', group: 'Foundations', family: 'Color', order: 3 };
</script>

<script lang="ts">
	import FoundationPage from '../../foundations/FoundationPage.svelte';
	import See from '../../foundations/See.svelte';
	import { states } from '../../color/states';
	import CodeSample from '../../color/CodeSample.svelte';
	import RoleCard from '../../color/RoleCard.svelte';
	import Tone from '../../color/Tone.svelte';
	import { modes, tokens, tone } from '../../color/color';

	// The groups and the uses are the canvas'; the values and the contrasts are read from the tokens. A group names the roles told here,
	// and links in `see` to what another page tells
	const groups: { title: string; names: string[]; code?: boolean; see?: { what: string; path: string; where: string }[] }[] = [
		{ title: 'Surfaces', names: ['surface', 'surface-alt', 'surface-raised', 'surface-inset'] },
		{ title: 'Text and lines', names: ['text', 'text-muted', 'line', 'line-strong'] },
		{ title: 'Accent', names: ['accent', 'on-accent'], see: [{ what: '--accent-tint · Lo elegido', path: 'foundations/accent-palette', where: 'Accent palette' }] },
		{ title: 'Status', names: [], see: states.map((state) => ({ what: `--${state.name} · ${state.label}`, path: 'foundations/ui-neutrals', where: 'UI neutrals' })) },
		{ title: 'Code', names: ['code-keyword', 'code-tag', 'code-attr', 'code-string'], code: true },
		{ title: 'Depth and state', names: ['elevation', 'elevation-filter', 'shadow-float', 'veil', 'state-to'], see: [{ what: '--tint-anil, --tint-teja y --tint-encino · Tarjetas destacadas', path: 'foundations/ui-neutrals', where: 'UI neutrals' }] }
	];
	const uses: Record<string, string> = {
		surface: 'Fondo de pantalla, de página y de hojas. Nivel 0.',
		'surface-alt': 'Filas, tarjetas, grupos y rieles: lo que se desplaza con la página. Nivel 1, sin sombra. Los controles encima de ella son un velo, no este color.',
		'surface-raised': 'Lo que tapa contenido, con --elevation: barra de pestañas, cabecera flotante, menú, diálogo, regresar flotante, botón sobre una imagen. Nivel 2. Una tarjeta en una lista no sube: es surface-alt.',
		'surface-inset': 'Relleno dentro de algo elevado: botón de icono, pastilla, campo. Un paso hacia el fondo. Nunca el mismo tono que su contenedor.',
		text: 'Texto principal y títulos.',
		'text-muted': 'Texto secundario, notas, ayuda, iconos de apoyo. No se aclara más.',
		line: 'Filetes y bordes suaves. Nunca marca un control ni lleva texto.',
		'line-strong': 'Borde de control: botón secundario, checkbox, radio, switch apagado.',
		accent: 'Botón principal, selección, switch encendido, enlace, foco. Lo cambian el producto y el cliente con data-accent.',
		'on-accent': 'Texto e icono sobre accent y danger. En oscuro el botón principal se invierte.',
		'code-keyword': 'Palabras clave del código de un ejemplo, sobre el bloque de código (surface-alt). Signos, comentarios y números de línea usan text-muted.',
		'code-tag': 'Etiquetas y componentes del código.',
		'code-attr': 'Atributos y propiedades del código.',
		'code-string': 'Textos entre comillas del código.',
		elevation: 'Nivel 2. En oscuro la profundidad la dan superficie y borde.',
		'elevation-filter': 'La sombra de elevation como filtro, para lo que cambia de forma.',
		'shadow-float': 'Nivel 4: la etiqueta de un botón de icono.',
		veil: 'Velo detrás de hojas y diálogos. Nivel 3.',
		'state-to': 'Hacia dónde se mezcla lo que tiene un fondo propio al señalarlo o presionarlo. No se pinta solo.'
	};
</script>

<FoundationPage lede="La lista única que usan los componentes, en dos temas. El tema oscuro cambia el valor, nunca el nombre. Un componente nunca escribe un color literal ni un color de marca: solo estos roles.">
	{#each groups as group (group.title)}
		<section>
			<h2>{group.title}</h2>
			{#if group.code}
				<CodeSample />
				<ul class="coderoles">
					{#each group.names as name (name)}
						<li data-role={name}>
							<code class="token">--{name}</code>
							<span class="use">{uses[name]}</span>
							<span class="values">{#each modes as mode (mode)}<Tone token={name} {mode} tone={tone(tokens, name, mode)} />{/each}</span>
						</li>
					{/each}
				</ul>
			{:else if group.names.length}
				<div class="grid">
					{#each group.names as name (name)}
						<RoleCard {name} use={uses[name] ?? tokens.color.roles.find((role) => role.name === name)?.usage ?? ''} />
					{/each}
				</div>
			{/if}
			{#if group.see}<See items={group.see} />{/if}
		</section>
	{/each}

	<section>
		<h2>Contrast</h2>
		<p>Contraste contra <code>surface</code> de cada tema (<code>on-accent</code>: contra <code>accent</code>; <code>accent-tint</code>: el texto <code>accent</code> sobre el tinte). No hay roles de presionado como <code>accent-pressed</code>: hover y presionado salen de una sola regla.</p>
		<See items={[{ what: 'Los mínimos que se piden', path: 'foundations/accessibility', where: 'Accessibility' }, { what: 'Cuánto cambia un color al señalarlo y al presionarlo', path: 'foundations/states', where: 'States' }]} />
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Una tinta de acento</b><span>Una sola tinta de acento por pantalla: la del producto (Añil por defecto) o la que eligió el cliente.</span></li>
			<li><b>Claro por defecto</b><span>Tema: claro por defecto; el oscuro sigue al sistema (<code>prefers-color-scheme</code>) y la persona puede fijarlo. Se guarda por dispositivo.</span></li>
			<li><b>Velo encima de una superficie</b><span>Las superficies son sólidas: página, tarjeta, grupo, fila y hoja. Un control que va encima (campo, pastilla, segmentado, insignia, botón tonal) es un velo de <code>text</code> al 5 %, al 11 % con el cursor encima y al 17 % presionado; lo elegido es <code>accent</code> al 12 %. Así se ve un paso por encima de cualquier fondo, también de una tarjeta de color, y no se invierte dentro de una caja. Dentro de una superficie elevada (menú, cabecera flotante, barra de pestañas) va en <code>surface-inset</code>, y sobre una foto, sólido.</span></li>
		</ol>
	</section>
</FoundationPage>

<style>
	.coderoles {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
		gap: 8px;
	}
	.coderoles li {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
		padding: 12px;
		border-radius: 16px;
		background: var(--surface-alt);
		font-size: 15px;
		line-height: 22px;
	}
	.values {
		display: flex;
		flex-wrap: wrap;
		gap: 8px 16px;
	}
</style>
