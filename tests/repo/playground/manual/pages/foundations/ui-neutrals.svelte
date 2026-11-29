<script module lang="ts">
	export const page = { title: 'UI neutrals', group: 'Foundations', family: 'Color', order: 2 };
</script>

<script lang="ts">
	import ColorPage from '../../color/ColorPage.svelte';
	import Ratio from '../../color/Ratio.svelte';
	import Tone from '../../color/Tone.svelte';
	import { label, modes, roleContrast, takenBy, tokens, tone, type Mode } from '../../color/color';

	// The colors of each section are named here; their values, the roles that take them and their contrast are read from the tokens
	const neutrals = ['papel', 'lino', 'hilo', 'arcilla', 'humo', 'tinta', 'carbon', 'ceniza', 'adobe', 'piedra'];
	const accentBase = ['anil', 'anil-claro'];
	const tints = ['anil-tinte', 'teja-tinte', 'encino-tinte', 'anil-tinte-noche', 'teja-tinte-noche', 'encino-tinte-noche'];
	const status = tokens.color.roles.filter((role) => ['danger', 'success', 'warning', 'info'].includes(role.name)).map((role) => role.name);
	const statusLabel: Record<string, string> = { danger: 'Peligro', success: 'Éxito', warning: 'Advertencia', info: 'Información' };

	/** The first role of a mode that takes the color and has a contrast to show. */
	const measured = (name: string, mode: Mode) => {
		for (const role of takenBy(tokens, name, mode)) {
			const contrast = roleContrast(tokens, role, mode);
			if (contrast) return { role, contrast };
		}
		return undefined;
	};
</script>

{#snippet colorTable(names: string[])}
	<div class="scroll">
		<table>
			<thead>
				<tr><th>Color</th><th>Token</th><th>Value</th><th>Roles in light</th><th>Roles in dark</th></tr>
			</thead>
			<tbody>
				{#each names as name (name)}
					<tr data-color={name}>
						<td>{label(name)}</td>
						<td><code>--{name}</code></td>
						<td><Tone token={name} mode="light" tone={tone(tokens, name, 'light')} /></td>
						{#each modes as mode (mode)}
							{@const found = measured(name, mode)}
							{@const takes = takenBy(tokens, name, mode)}
							<td>
								{#if takes.length}
									{takes.join(', ')}{#if found} · <Ratio measure={found.contrast} {mode} />{:else if takes.includes('line')} · decorativo{/if}
								{:else}
									—
								{/if}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/snippet}

<ColorPage lede="Valores que salen de la marca pero solo existen en pantalla: neutros intermedios, el tema oscuro, los colores base de los estados y los tintes de tarjeta. Son primitivos: ningún componente los usa directo, solo a través de Color roles.">
	<section>
		<h2>Neutrals</h2>
		<p>Superficies, texto y filetes. El oscuro invierte la marca: Tinta es el fondo y Papel el texto. Sigue cálido, sin negro ni blanco puros.</p>
		{@render colorTable(neutrals)}
	</section>

	<section>
		<h2>Accent base</h2>
		<p>El acento por defecto es Añil en claro. Añil no pasa sobre Tinta, así que en oscuro es Añil claro.</p>
		{@render colorTable(accentBase)}
	</section>

	<section>
		<h2>Status colors</h2>
		<p>Peligro, éxito, advertencia e información. Son vivos y propios, separados de los acentos (de tierra y apagados): Peligro no es Teja ni Grana, Éxito no es Encino, Información queda entre Añil y Jade. Se nombran por su función, nunca por su color.</p>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Color</th><th>Token</th><th>Light</th><th>Dark</th></tr>
				</thead>
				<tbody>
					{#each status as name (name)}
						<tr data-color={name}>
							<td>{statusLabel[name]}</td>
							<td><code>--{name}</code></td>
							{#each modes as mode (mode)}
								{@const contrast = roleContrast(tokens, name, mode)}
								<td>
									<Tone token={name} {mode} tone={tone(tokens, name, mode)} />
									{#if contrast}<br /><Ratio measure={contrast} {mode} />{/if}
								</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Card tints</h2>
		<p>Añil, Teja y Encino al 12–16 % sobre Papel, y al 35 % sobre Tinta en oscuro. Solo fondo de tarjeta destacada, con texto en <code>text</code>. El tinte de selección sale del acento y está en Accent palette.</p>
		{@render colorTable(tints)}
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Nombre propio para los intermedios</b><span>Los neutros intermedios tienen nombre propio para no leerse como versiones de Papel o Tinta. Papel y Tinta son los únicos neutros de marca, y el oscuro solo los intercambia.</span></li>
			<li><b>Solo en pantalla</b><span>Ningún primitivo de esta página va en impresos ni redes: son solo de pantalla.</span></li>
			<li><b>line es decorativo</b><span><code>line</code> (Hilo, Ceniza) es decorativo: nunca marca un control ni lleva texto. El borde de un control es <code>line-strong</code>.</span></li>
			<li><b>Estado con icono y texto</b><span>Éxito, Advertencia e Información solo dicen su estado, siempre con icono y texto.</span></li>
			<li><b>Primero entra aquí</b><span>Un valor nuevo de interfaz entra aquí primero, con su razón y su contraste en los dos temas.</span></li>
		</ol>
	</section>
</ColorPage>
