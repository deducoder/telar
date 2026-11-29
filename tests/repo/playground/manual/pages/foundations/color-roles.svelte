<script module lang="ts">
	export const page = { title: 'Color roles', group: 'Foundations', family: 'Color', order: 3 };
</script>

<script lang="ts">
	import ColorPage from '../../color/ColorPage.svelte';
	import Ratio from '../../color/Ratio.svelte';
	import Tone from '../../color/Tone.svelte';
	import { modes, roleContrast, tokens, tone } from '../../color/color';

	// The groups and the uses are the canvas'; the values and the contrasts are read from the tokens
	const groups = [
		{ title: 'Surfaces', names: ['surface', 'surface-alt', 'surface-raised', 'surface-inset'] },
		{ title: 'Text and lines', names: ['text', 'text-muted', 'line', 'line-strong'] },
		{ title: 'Accent', names: ['accent', 'on-accent', 'accent-tint'] },
		{ title: 'Status', names: ['danger', 'success', 'warning', 'info'] },
		{ title: 'Code', names: ['code-keyword', 'code-tag', 'code-attr', 'code-string'] },
		{ title: 'Tints, depth and state', names: ['tint-anil', 'tint-teja', 'tint-encino', 'elevation', 'elevation-filter', 'shadow-float', 'veil', 'state-to'] }
	];
	const uses: Record<string, string> = {
		surface: 'Fondo de pantalla, de página y de hojas. Nivel 0.',
		'surface-alt': 'Campos, filas, tarjetas, pastillas y rieles: lo que se desplaza con la página. Nivel 1, sin sombra.',
		'surface-raised': 'Lo que tapa contenido, con --elevation: barra de pestañas, cabecera flotante, menú, diálogo, botón flotante, botón sobre una imagen. Nivel 2. Una tarjeta en una lista no sube: es surface-alt.',
		'surface-inset': 'Relleno dentro de algo elevado: botón de icono, pastilla, campo. Un paso hacia el fondo. Nunca el mismo tono que su contenedor.',
		text: 'Texto principal y títulos.',
		'text-muted': 'Texto secundario, notas, ayuda, iconos de apoyo. No se aclara más.',
		line: 'Filetes y bordes suaves; también el relleno de lo deshabilitado. Nunca marca un control.',
		'line-strong': 'Borde de control: botón secundario, checkbox, radio, switch apagado; anillo de foco de secundario, texto e icono.',
		accent: 'Botón principal, selección, switch encendido, enlace, foco. Lo cambian el producto y el cliente con data-accent.',
		'on-accent': 'Texto e icono sobre accent y danger. En oscuro el botón principal se invierte.',
		'accent-tint': 'Lo elegido: pestaña actual, segmento, pastilla, insignia de acento, con texto accent 500. Sale de color-mix(accent 12 %, surface).',
		danger: 'Errores y borrar.',
		success: 'Confirmaciones.',
		warning: 'Un estado que se espera o se resuelve (bloqueo, cuenta desactivada).',
		info: 'Avisos y toasts informativos. Nunca una acción.',
		'code-keyword': 'Palabras clave del código de un ejemplo, sobre el bloque de código (surface-alt). Signos, comentarios y números de línea usan text-muted.',
		'code-tag': 'Etiquetas y componentes del código.',
		'code-attr': 'Atributos y propiedades del código.',
		'code-string': 'Textos entre comillas del código.',
		'tint-anil': 'Fondo de tarjeta destacada, con texto text.',
		'tint-teja': 'Fondo de tarjeta destacada, con texto text.',
		'tint-encino': 'Fondo de tarjeta destacada, con texto text.',
		elevation: 'Nivel 2. En oscuro la profundidad la dan superficie y borde.',
		'elevation-filter': 'La sombra de elevation como filtro, para lo que cambia de forma.',
		'shadow-float': 'Nivel 4: solo el toast.',
		veil: 'Velo detrás de hojas y diálogos. Nivel 3.',
		'state-to': 'Hacia dónde se mezclan hover y presionado. No se pinta: solo lo usa la regla de Interaction states.'
	};
</script>

<ColorPage lede="La lista única que usan los componentes, en dos temas. El tema oscuro cambia el valor, nunca el nombre. Un componente nunca escribe un color literal ni un color de marca: solo estos roles.">
	{#each groups as group (group.title)}
		<section>
			<h2>{group.title}</h2>
			<div class="scroll">
				<table>
					<thead>
						<tr><th>Token</th><th>Light</th><th>Dark</th><th>Contrast</th><th>Use</th></tr>
					</thead>
					<tbody>
						{#each group.names as name (name)}
							<tr data-role={name}>
								<td><code>--{name}</code></td>
								{#each modes as mode (mode)}
									<td><Tone token={name} {mode} tone={tone(tokens, name, mode)} /></td>
								{/each}
								<td>
									{#each modes as mode (mode)}
										{@const contrast = roleContrast(tokens, name, mode)}
										{#if contrast}
											<div>
												<Ratio measure={contrast} {mode} />
												<small>{mode === 'light' ? 'claro' : 'oscuro'}, <code>{contrast.foregroundName}</code> sobre <code>{contrast.backgroundName}</code></small>
											</div>
										{/if}
									{:else}
										—
									{/each}
								</td>
								<td>{uses[name] ?? tokens.color.roles.find((role) => role.name === name)?.usage}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		</section>
	{/each}

	<section>
		<h2>Contrast</h2>
		<p>Contraste contra <code>surface</code> de cada tema (<code>on-accent</code>: contra <code>accent</code>; <code>accent-tint</code>: el texto <code>accent</code> sobre el tinte). El mínimo es 4.5:1; el borde de control (<code>line-strong</code>) pide 3:1. No hay roles de presionado como <code>accent-pressed</code>: hover y presionado salen de una sola regla.</p>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Una tinta de acento</b><span>Una sola tinta de acento por pantalla: la del producto (Añil por defecto) o la que eligió el cliente.</span></li>
			<li><b>Teja y Encino no son estado</b><span>Teja y Encino aparecen como tinte o bloque, nunca como estado: el error es <code>danger</code>.</span></li>
			<li><b>Dos bloques, una acción</b><span>Máximo dos bloques de color por página y una acción principal por sección.</span></li>
			<li><b>Nunca solo por color</b><span>Un color que hay que distinguir también cambia de claridad, no solo de tono. Ningún estado depende solo del color: lleva icono y texto.</span></li>
			<li><b>Claro por defecto</b><span>Tema: claro por defecto; el oscuro sigue al sistema (<code>prefers-color-scheme</code>) y la persona puede fijarlo. Se guarda por dispositivo.</span></li>
			<li><b>Relleno distinto a su contenedor</b><span>Un relleno nunca tiene el mismo tono que su contenedor: dentro de una superficie elevada todo lo relleno va en <code>surface-inset</code>.</span></li>
		</ol>
	</section>
</ColorPage>
