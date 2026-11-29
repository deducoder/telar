<script module lang="ts">
	export const page = { title: 'Typography', group: 'Foundations', family: 'Tipografía', order: 5 };
</script>

<script lang="ts">
	import ColorPage from '../../color/ColorPage.svelte';
	import See from '../../color/See.svelte';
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
	// The cases read grouped by their voice, each group set in the family it names
	const grouped = (
		[
			['Voz', '--font-title'],
			['Interfaz', '--font-text'],
			['Code', '--font-mono']
		] as const
	).map(([voice, token]) => ({ voice, token, cases: chosen.filter((one) => one[1] === voice) }));
</script>

<ColorPage lede="IBM Plex en tres voces. La serif habla, la sans opera y la mono es solo para código. La regla corta: la serif encabeza y se lee; la sans opera, lista y dice lo del sistema.">
	<section>
		<h2>Families</h2>
		<div class="grid">
			{#each fonts as font (font.token)}
				<article class="card" data-font={font.token}>
					<div class="specimen" style:font-family="var({font.token})">
						<span class="aa">Aa Ññ ¿ʼ</span>
						<span class="name">{font.name}</span>
					</div>
					<div class="about">
						<b class="role">{uses[font.token].role}</b>
						<p>{uses[font.token].use}</p>
						<dl>
							<dt>Token</dt>
							<dd><code>{font.token}</code></dd>
							<dt>Valor</dt>
							<dd><code data-value={font.value}>{font.value}</code></dd>
						</dl>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<section>
		<h2>Which voice</h2>
		<p>Se decide por rol, no por familia: Voz es <code>--font-title</code> e Interfaz es <code>--font-text</code>. Si un producto o un cliente elige un par todo sans, la regla sigue igual.</p>
		<div class="grid">
			{#each grouped as group (group.voice)}
				<article class="card" data-voice={group.voice}>
					<div class="head" style:font-family="var({group.token})">
						<span>{group.voice}</span>
						<small><span data-count>{group.cases.length}</span> <span class="t-vh">casos</span></small>
					</div>
					<ul class="cases">
						{#each group.cases as [element, , why] (element)}
							<li><b>{element}</b><span>{why}</span></li>
						{/each}
					</ul>
				</article>
			{/each}
		</div>
	</section>

	<section>
		<h2>Languages</h2>
		<p>Telar se escribe en español, inglés, tsotsil y tseltal. Las cinco fuentes Plex cubren ñ, acentos, ¿ ¡ y el apóstrofo ʼ (U+02BC).</p>
		<Modes name="languages">
			{#snippet children()}
				<p class="phrase" lang="es">¿Qué necesitas hoy?</p>
				<p class="phrase" lang="en">What do you need today?</p>
				<p class="phrase" lang="tzo">[Frase en tsotsil, por confirmar con una persona hablante]</p>
			{/snippet}
		</Modes>
		<See items={[{ what: 'El atributo lang de cada fragmento', path: 'foundations/accessibility', where: 'Accessibility' }]} />
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>La interfaz es la base</b><span>La base de toda pantalla y componente es <code>--font-text</code>. La voz se pide explícitamente, nunca se hereda.</span></li>
			<li><b>Un titular, un estilo</b><span>Un titular va completo en un estilo; nunca una palabra en itálica dentro de él.</span></li>
			<li><b>Sin antetítulos</b><span>Sin etiquetas pequeñas en mayúsculas sobre los títulos.</span></li>
			<li><b>Botones en Sans 400</b><span>Botones y navegación en Plex Sans 400, 16 px, en todos los productos.</span></li>
			<li><b>Cambia el par, no la escala</b><span>Un producto puede cambiar el par (página Theming), nunca la escala (Type scale).</span></li>
		</ol>
	</section>
</ColorPage>

<style>
	.specimen {
		display: grid;
		gap: 2px;
		padding: 18px 16px;
		border-radius: 22px;
		background: var(--surface-alt);
		overflow-wrap: anywhere;
	}
	.aa {
		font-size: 48px;
		line-height: 56px;
	}
	.name {
		font-size: 18px;
		line-height: 26px;
	}
	.role {
		font: 400 20px/26px var(--font-title);
	}
	dl {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr);
		gap: 4px 8px;
		margin: 0;
		font-size: 14px;
		line-height: 22px;
	}
	dt {
		color: var(--text-muted);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 8px;
		padding: 14px 16px;
		border-radius: 22px;
		background: var(--surface-alt);
		font-size: 24px;
		line-height: 30px;
	}
	.head small {
		font: 400 14px/20px var(--font-text);
		color: var(--text-muted);
	}
	.cases {
		list-style: none;
		margin: 0;
		padding: 4px 10px;
	}
	.cases li {
		display: grid;
		gap: 2px;
		padding: 10px 0;
		font-size: 15px;
		line-height: 22px;
	}
	.cases li + li {
		border-top: 1px solid var(--line);
	}
	.cases b {
		font-weight: 500;
	}
	.cases span {
		color: var(--text-muted);
	}
	.phrase {
		margin: 0;
		overflow-wrap: anywhere;
	}
</style>
