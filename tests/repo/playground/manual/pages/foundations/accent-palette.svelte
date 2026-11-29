<script module lang="ts">
	export const page = { title: 'Accent palette', group: 'Foundations', family: 'Color', order: 4 };
</script>

<script lang="ts">
	import ColorPage from '../../color/ColorPage.svelte';
	import Ratio from '../../color/Ratio.svelte';
	import { accentRows, modes, tokens } from '../../color/color';

	const rows = accentRows(tokens);
	const onText = { light: 'Papel', dark: 'Tinta' };
</script>

{#snippet value(name: string, mode: 'light' | 'dark', color: string)}
	<span class="tone" data-token="--accent" data-accent={name} data-mode={mode} data-value={color}><i style:background={color}></i><code>{color}</code></span>
{/snippet}

<ColorPage lede="Nueve acentos que cualquier producto puede usar como accent. Cada uno trae su valor claro y su valor oscuro, y los dos pasan 4.5:1 con su texto encima. Hover, presionado y tinte de selección no se guardan: salen del acento.">
	<section>
		<h2>Palette</h2>
		<p>El acento por defecto es Añil. Añil no pasa sobre Tinta, así que en oscuro es Añil claro (<code>--anil-claro</code>).</p>
		<p>Cada acento con su token, su valor claro y su valor oscuro, y el contraste del texto que va encima: Papel en claro, Tinta en oscuro.</p>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Accent</th><th>Token</th><th>Light</th><th>Dark</th><th>Kind</th></tr>
				</thead>
				<tbody>
					{#each rows as row (row.name)}
						<tr data-accent={row.name}>
							<td>{row.label}{#if row.default} (por defecto){/if}</td>
							<td><code>data-accent="{row.name}"</code> → <code>--accent</code></td>
							{#each modes as mode (mode)}
								<td>
									{@render value(row.name, mode, row.value[mode])}<br />
									<small>texto {onText[mode]} encima</small> <Ratio measure={row.onAccent[mode]} {mode} />
								</td>
							{/each}
							<td>{row.brand ? 'Marca' : 'Solo interfaz'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Selection tint</h2>
		<p>Lo elegido va en <code>--accent-tint</code>: <code>color-mix(in srgb, var(--accent) 12%, var(--surface))</code>, con texto <code>accent</code> 500. Contraste del texto sobre el tinte:</p>
		<div class="scroll">
			<table>
				<thead>
					<tr><th>Accent</th><th>Light tint</th><th>Contrast</th><th>Dark tint</th><th>Contrast</th></tr>
				</thead>
				<tbody>
					{#each rows as row (row.name)}
						<tr data-tint={row.name}>
							<td>{row.label}</td>
							{#each modes as mode (mode)}
								<td><span class="tone" data-token="--accent-tint" data-accent={row.name} data-mode={mode} data-value={row.tint[mode]}><i style:background={row.tint[mode]}></i><code>{row.tint[mode]}</code></span></td>
								<td><Ratio measure={row.overTint[mode]} {mode} /></td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>As text</h2>
		<p>El acento también es texto: lo elegido, las insignias y el enlace en hover. Por eso se mide como texto sobre <code>surface</code> y <code>surface-alt</code> de cada tema.</p>
		<div class="scroll">
			<table>
				<thead>
					<tr><th><code>data-accent</code></th><th>Light / surface</th><th>Light / surface-alt</th><th>Dark / surface</th><th>Dark / surface-alt</th></tr>
				</thead>
				<tbody>
					{#each rows as row (row.name)}
						<tr data-text={row.name}>
							<td><code>{row.name}</code></td>
							{#each modes as mode (mode)}
								<td><Ratio measure={row.asText[mode].surface} {mode} /></td>
								<td><Ratio measure={row.asText[mode].surfaceAlt} {mode} /></td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<section>
		<h2>Rules</h2>
		<ol class="rules">
			<li><b>El producto elige de la paleta</b><span>Un producto elige su acento de esta paleta (por defecto Añil). Si deja que sus clientes elijan, ofrece un subconjunto o la paleta completa, nunca un selector libre.</span></li>
			<li><b>Cómo se aplica</b><span>Se aplica con <code>data-accent</code> sobre <code>.telar</code>. Solo cambia <code>--accent</code>.</span></li>
			<li><b>Sólido solo para lo principal</b><span>El acento sólido se reserva para la acción más importante de la pantalla. Lo elegido usa el tinte, nunca el sólido.</span></li>
			<li><b>Marca o solo interfaz</b><span>Añil, Encino y Teja son marca. Jade, Cacao, Grana, Ciruela, Ámbar y Lana son solo de interfaz: no van en impresos ni redes.</span></li>
			<li><b>No se confunde con un estado</b><span>Ningún acento comparte valor con un estado. Ámbar queda cerca de Advertencia en tono; Advertencia siempre lleva icono de triángulo y texto.</span></li>
			<li><b>Primero entra aquí</b><span>Un acento nuevo entra aquí primero, con sus dos valores y su contraste en los dos temas. No hay colores libres.</span></li>
			<li><b>Qué debe medir</b><span>Un acento entra a la paleta solo si su texto mide 4.5:1 o más en claro y en oscuro sobre <code>surface</code>, sobre <code>surface-alt</code> y sobre su propio tinte (<code>--accent-tint</code>, lo elegido en pill y segmento). Si un producto mide menos, revisa que use el valor de esta paleta.</span></li>
		</ol>
	</section>
</ColorPage>

<style>
	.tone {
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	i {
		flex: none;
		width: 24px;
		height: 24px;
		border-radius: 999px;
		box-shadow: inset 0 0 0 1px var(--line-strong);
	}
</style>
