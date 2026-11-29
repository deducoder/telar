<script module lang="ts">
	export const page = { title: 'UI neutrals', group: 'Foundations', family: 'Color', order: 2 };
</script>

<script lang="ts">
	import Chip from '../../color/Chip.svelte';
	import ColorPage from '../../color/ColorPage.svelte';
	import Ratio from '../../color/Ratio.svelte';
	import See from '../../color/See.svelte';
	import { states } from '../../color/states';
	import { label, modes, palette, roleContrast, tokens, tone, type Mode } from '../../color/color';

	// The colors of each section are named here; their values and their contrast are read from the tokens
	const neutrals = ['papel', 'lino', 'hilo', 'arcilla', 'humo', 'tinta', 'carbon', 'ceniza', 'adobe', 'piedra'];
	const ramps = [
		{ title: 'De Papel a Humo', names: neutrals.slice(0, 5) },
		{ title: 'De Tinta a Piedra', names: neutrals.slice(5) }
	];
	const tints = ['anil', 'teja', 'encino'];
	const colors = { light: palette(tokens, 'light'), dark: palette(tokens, 'dark') };
	const names = { light: 'Claro', dark: 'Oscuro' };
	const value = (name: string) => tone(tokens, name, 'light').value;

	/** Both halves of a chip that paints a role as the ground of its sample, or the sample over the surface. */
	const halves = (token: string, ground: (mode: Mode) => string, color: (mode: Mode) => string) => ({
		light: { background: ground('light'), color: color('light'), tone: tone(tokens, token, 'light') },
		dark: { background: ground('dark'), color: color('dark'), tone: tone(tokens, token, 'dark') }
	});
</script>

<ColorPage lede="Valores que salen de la marca pero solo existen en pantalla: neutros intermedios, el tema oscuro, los colores base de los estados y los tintes de tarjeta. Son primitivos: ningún componente los usa directo, solo a través de Color roles.">
	<section>
		<h2>Neutrals</h2>
		<p>Superficies, texto y filetes. El oscuro invierte la marca: Tinta es el fondo y Papel el texto. Sigue cálido, sin negro ni blanco puros.</p>
		<div class="grid">
			{#each ramps as ramp (ramp.title)}
				<div class="rampbox">
					<small>{ramp.title}</small>
					<div class="ramp">
						{#each ramp.names as name (name)}
							<i style:background={value(name)}><span style:background={colors.light.papel} style:color={colors.light.tinta}>{label(name)}</span></i>
						{/each}
					</div>
				</div>
			{/each}
		</div>
		<div class="grid specs">
			{#each neutrals as name (name)}
				<article class="spec tone" data-color={name} data-token="--{name}" data-mode="light" data-value={value(name)}>
					<i style:background={value(name)}></i>
					<div><b>{label(name)}</b> <code class="token">--{name}</code> <code>{value(name)}</code></div>
				</article>
			{/each}
		</div>
		<See items={[{ what: 'Qué rol usa cada color, y su contraste', path: 'foundations/color-roles', where: 'Color roles' }]} />
	</section>

	<section>
		<h2>Status colors</h2>
		<p>Peligro, éxito, advertencia e información. Son vivos y propios, separados de los acentos (de tierra y apagados): Peligro no es Teja ni Grana, Éxito no es Encino, Información queda entre Añil y Jade. Se nombran por su función, nunca por su color. Éxito, Advertencia e Información solo dicen su estado. Teja y Encino aparecen como tinte o bloque, nunca como estado.</p>
		<div class="grid">
			{#each states as state (state.name)}
				<article class="card" data-color={state.name} data-status={state.name}>
					<Chip token={state.name} halves={halves(state.name, (mode) => colors[mode].surface, (mode) => colors[mode][state.name])}>
						{#snippet sample()}
							<span class="state"><svg viewBox="0 -960 960 960" aria-hidden="true"><path d={state.icon} /></svg>{state.label}</span>
						{/snippet}
					</Chip>
					<div class="about">
						<code class="token">--{state.name}</code>
						<p>{state.use}</p>
						<div class="badges">
							{#each modes as mode (mode)}
								<span>{names[mode]} <Ratio measure={roleContrast(tokens, state.name, mode)!} {mode} /></span>
							{/each}
						</div>
					</div>
				</article>
			{/each}
		</div>
	</section>

	<section>
		<h2>Card tints</h2>
		<p>Añil, Teja y Encino al 12–16 % sobre Papel, y al 35 % sobre Tinta en oscuro. Solo fondo de tarjeta destacada, con texto en <code>text</code>.</p>
		<div class="grid">
			{#each tints as name (name)}
				<article class="card" data-tint-card={name}>
					<Chip token="tint-{name}" halves={halves(`tint-${name}`, (mode) => colors[mode][`tint-${name}`], (mode) => colors[mode].text)}>
						{#snippet sample()}
							<span class="featured">Tarjeta destacada</span>
						{/snippet}
					</Chip>
					<div class="about">
						<b>{label(name)} tinte</b>
						<code class="token">--tint-{name}</code>
						<dl>
							<dt>Claro</dt>
							<dd><code>--{name}-tinte</code></dd>
							<dt>Oscuro</dt>
							<dd><code>--{name}-tinte-noche</code></dd>
						</dl>
					</div>
				</article>
			{/each}
		</div>
		<See items={[{ what: 'El tinte de selección, que sale del acento', path: 'foundations/accent-palette', where: 'Accent palette' }]} />
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>Nombre propio para los intermedios</b><span>Los neutros intermedios tienen nombre propio para no leerse como versiones de Papel o Tinta. Papel y Tinta son los únicos neutros de marca, y el oscuro solo los intercambia.</span></li>
			<li><b>Solo en pantalla</b><span>Ningún primitivo de esta página va en impresos ni redes: son solo de pantalla.</span></li>
			<li><b>Primero entra aquí</b><span>Un valor nuevo de interfaz entra aquí primero, con su razón y su contraste en los dos temas.</span></li>
		</ol>
	</section>
</ColorPage>

<style>
	.rampbox {
		display: grid;
		gap: 4px;
		min-width: 0;
	}
	.ramp {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		overflow: hidden;
		border: 1px solid var(--line);
		border-radius: 16px;
	}
	.ramp i {
		display: flex;
		align-items: flex-end;
		justify-content: center;
		height: 72px;
		padding-bottom: 6px;
		font-style: normal;
	}
	.ramp span {
		padding: 0 6px;
		border-radius: 999px;
		font: 500 12px/16px var(--font-text);
	}
	.specs {
		margin-top: 12px;
	}
	.spec {
		display: flex;
		gap: 12px;
		align-items: center;
		min-width: 0;
		padding: 12px;
		border-radius: 16px;
		background: var(--surface-alt);
	}
	.spec i {
		flex: none;
		width: 44px;
		height: 44px;
		border: 1px solid var(--line-strong);
		border-radius: 14px;
	}
	.spec div {
		display: flex;
		flex-wrap: wrap;
		align-content: center;
		gap: 0 10px;
		min-width: 0;
		font-size: 14px;
		line-height: 20px;
	}
	.spec b {
		width: 100%;
		font-weight: 500;
		font-size: 16px;
	}
	.state {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font: 500 15px/20px var(--font-text);
	}
	.state svg {
		width: 20px;
		height: 20px;
		fill: currentColor;
	}
	.featured {
		font: 400 17px/22px var(--font-title);
		text-align: center;
	}
	.badges {
		display: flex;
		flex-wrap: wrap;
		gap: 6px 12px;
		font-size: 13px;
		line-height: 22px;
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
	}
</style>
