<script lang="ts" module>
	export const device = {
		title: 'Página larga con capas',
		note: 'Barras de Safari',
		steps: [
			'La pantalla Mis productos abre con la hoja Editar producto, una pregunta encima y un aviso: desplaza la página de fondo hacia arriba y hacia abajo.',
			'Mira las barras de Safari ocultarse y mostrarse.',
			'La hoja, la pregunta y el aviso se quedan en la pantalla visible, sin saltos.',
			'Toca Cancelar en la pregunta: queda la hoja, con su velo, sobre la página.'
		]
	};
</script>

<script lang="ts">
	import Sheet from '../../../../components/Sheet.svelte';
	import Dialog from '../../../../components/Dialog.svelte';
	import Toast from '../../../../components/Toast.svelte';

	// A long products page, scrolled down: the sheet that edits one, a question over it and a notice.
	let { theme = 'light' }: { theme?: string } = $props();
	let sheet = $state(true);
	let question = $state(true);
	const toast = { id: 1, tone: 'ok' as const, text: 'Producto guardado' };
	const tints = ['--tint-anil', '--tint-teja', '--tint-encino'];
	const products = ['Café de olla', 'Pan de elote', 'Chilaquiles verdes', 'Agua de jamaica', 'Enchiladas suizas', 'Tamal oaxaqueño', 'Atole de vainilla', 'Flan casero'];
	const list = Array.from({ length: 24 }, (_, i) => ({ id: i, name: products[i % products.length], price: 30 + ((i * 17) % 90) }));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	<div style="padding:16px;display:flex;flex-direction:column;gap:12px">
		<div class="t-sechead"><h3>Mis productos</h3></div>
		{#each list as product (product.id)}
			<a class="t-card t-card--photo" href="#producto-{product.id}">
				<span class="ph" style="background:var({tints[product.id % tints.length]})"></span>
				<h4>{product.name}</h4>
				<p>${product.price}.00 · Disponible</p>
			</a>
		{/each}
	</div>
	<Sheet bind:open={sheet} title="Editar producto" closeLabel="Cerrar">
		<div class="t-field">
			<label class="t-label" for="l-name">Nombre</label>
			<input id="l-name" class="t-input" value="Café de olla" />
		</div>
		<div class="t-field">
			<label class="t-label" for="l-price">Precio</label>
			<div class="t-affix"><span class="pre">$</span><input id="l-price" class="t-input" inputmode="decimal" value="45.00" /></div>
		</div>
		{#snippet action()}<button type="button" class="t-btn t-btn--primary t-btn--block">Guardar</button>{/snippet}
	</Sheet>
	<Dialog bind:open={question} destructive title="¿Eliminar este producto?" message="Se quita de tu tienda y no se puede deshacer." confirmLabel="Eliminar" cancelLabel="Cancelar" />
	<Toast {toast} />
</div>
