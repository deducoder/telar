<script module lang="ts">
	export const page = { title: 'Typography', group: 'Foundations', family: 'Tipografía', order: 5 };
</script>

<script lang="ts">
	import ColorPage from '../../color/ColorPage.svelte';
	import Modes from '../../foundations/Modes.svelte';
	import { tokens, voices } from '../../foundations/foundations';

	// The roles, the uses and the rules are the canvas'; the families come from the tokens
	const uses: Record<string, { role: string; use: string }> = {
		'--font-title': { role: 'Voice', use: 'Títulos, nombres y lectura. 400 e itálica 400.' },
		'--font-text': { role: 'Interface', use: 'Interfaz, botones, campos, tablas. 400; 500 para énfasis y cifras. No se usa 600 fuera de encabezados de tabla.' },
		'--font-mono': { role: 'Code', use: 'Código, comandos y lo que se copia letra por letra.' }
	};
	const chosen: [string, string, string][] = [
		['Título de pantalla, de hoja, de diálogo, de sección, de grupo y de tarjeta', 'Voz', 'Encabeza lo que estás viendo; se lee, no se toca.'],
		['Un nombre que encabeza su propia vista (el título de la hoja que edita ese elemento)', 'Voz', 'Ahí funciona como título.'],
		['Nombres dentro de una lista, fila, grupo o elemento que se ordena', 'Interfaz', 'Se escanean, no se leen: en tamaño de fila la sans es más legible.'],
		['Descripciones y párrafos de lectura', 'Voz', 'Lectura.'],
		['Botones de todo tipo y enlaces de acción', 'Interfaz', 'Se toca.'],
		['Barra de pestañas, título corto de una cabecera fija, navegación, migas', 'Interfaz', 'Navegar es operar. El título grande de la pantalla, en el contenido, sí es voz.'],
		['Pastillas, segmentos, filtros', 'Interfaz', 'Se tocan.'],
		['Campos: etiqueta, valor escrito, ayuda, error, buscador', 'Interfaz', 'Lo que escribes es un dato, no un título, aunque sea un nombre.'],
		['Avisos, toasts, insignias, estados', 'Interfaz', 'Lo dice el sistema.'],
		['Precios, totales, contadores, horarios, fechas', 'Interfaz', 'La sans alinea mejor los números (tabular-nums).'],
		['Pie, notas legales, subtítulo de hoja', 'Interfaz', 'Información de servicio.'],
		['Identificadores, contraseñas temporales, código', 'Code', 'Hay que copiarlo letra por letra.']
	];
	const fonts = voices(tokens);
</script>

<ColorPage lede="IBM Plex en tres voces. La serif habla, la sans opera y la mono es solo para código. La regla corta: la serif encabeza y se lee; la sans opera, lista y dice lo del sistema.">
	<section>
		<h2>Families</h2>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Voice</th><th>Token</th><th>Value</th><th>Use</th></tr>
				</thead>
				<tbody>
					{#each fonts as font (font.token)}
						<tr data-font={font.token}>
							<td>{uses[font.token].role}</td>
							<td><code>{font.token}</code></td>
							<td><code data-value={font.value}>{font.value}</code></td>
							<td>{uses[font.token].use}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<Modes name="families">
			{#snippet children()}
				{#each fonts as font (font.token)}
					<div class="family" data-font={font.token}>
						<span class="what">{uses[font.token].role} · <code>{font.token}</code></span>
						<span class="aa" style:font-family="var({font.token})">Aa Ññ ¿ʼ</span>
						<span class="name">{font.name}</span>
					</div>
				{/each}
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>Which voice</h2>
		<p>Se decide por rol, no por familia: Voz es <code>--font-title</code> e Interfaz es <code>--font-text</code>. Si un producto o un cliente elige un par todo sans, la regla sigue igual.</p>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Element</th><th>Voice</th><th>Why</th></tr>
				</thead>
				<tbody>
					{#each chosen as [element, voice, why] (element)}
						<tr><td>{element}</td><td>{voice}</td><td>{why}</td></tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Languages</h2>
		<p>Telar se escribe en español, inglés, tsotsil y tseltal. Las cinco fuentes Plex cubren ñ, acentos, ¿ ¡ y el apóstrofo ʼ (U+02BC). Cada fragmento lleva su atributo <code>lang</code>.</p>
		<Modes name="languages">
			{#snippet children()}
				<p class="phrase" lang="es">¿Qué necesitas hoy?</p>
				<p class="phrase" lang="en">What do you need today?</p>
				<p class="phrase" lang="tzo">[Frase en tsotsil, por confirmar con una persona hablante]</p>
			{/snippet}
		</Modes>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>La interfaz es la base</b><span>La base de toda pantalla y componente es <code>--font-text</code>. La voz se pide explícitamente, nunca se hereda.</span></li>
			<li><b>La voz solo encabeza</b><span>La voz solo encabeza: título de pantalla, hoja, diálogo, sección, grupo o tarjeta, y los párrafos de lectura. Lo que va dentro de una lista es interfaz, aunque sea un nombre.</span></li>
			<li><b>Un titular, un estilo</b><span>Un titular va completo en un estilo; nunca una palabra en itálica dentro de él.</span></li>
			<li><b>Sin antetítulos</b><span>Sin etiquetas pequeñas en mayúsculas sobre los títulos.</span></li>
			<li><b>Botones en Sans 400</b><span>Botones y navegación en Plex Sans 400, 16 px, en todos los productos.</span></li>
			<li><b>Cambia el par, no la escala</b><span>Un producto puede cambiar el par (página Theming), nunca la escala (Type scale).</span></li>
		</ol>
	</section>
</ColorPage>

<style>
	.family {
		display: grid;
		gap: 4px;
	}
	.what,
	.name {
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
	.aa {
		font-size: 40px;
		line-height: 48px;
		overflow-wrap: anywhere;
	}
	.phrase {
		margin: 0;
		overflow-wrap: anywhere;
	}
</style>
