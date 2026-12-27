<script lang="ts" module>
	export const device = {
		title: 'Long page with layers',
		note: 'Barras de Safari',
		steps: [
			'La pantalla Mis elementos abre bajada, con la hoja Editar elemento, una pregunta encima y un aviso: arrastra sobre el velo hacia arriba y hacia abajo.',
			'La página de fondo no se mueve, y la hoja, la pregunta y el aviso se quedan en la pantalla visible, sin saltos.',
			'Toca Cancelar en la pregunta: queda la hoja, con su velo, sobre la página.'
		]
	};
</script>

<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Toast from '../../../components/Toast/Toast.svelte';
	import { onMount } from 'svelte';

	// A long page of items, scrolled down: the sheet that edits one, a question over it and a notice. The page is scrolled
	// before they open, since an open layer keeps the page behind it still.
	let { theme = 'light' }: { theme?: string } = $props();
	let sheet = $state(false);
	let question = $state(false);
	onMount(() => {
		window.scrollTo(0, 1500);
		sheet = true;
		question = true;
	});
	const toast = { id: 1, tone: 'success' as const, text: 'Elemento guardado' };
	const tints = ['--tint-anil', '--tint-teja', '--tint-encino'];
	const names = ['Elemento uno', 'Elemento dos', 'Elemento tres', 'Elemento cuatro', 'Elemento cinco', 'Elemento seis', 'Elemento siete', 'Elemento ocho'];
	const list = Array.from({ length: 24 }, (_, i) => ({ id: i, name: names[i % names.length], price: 30 + ((i * 17) % 90) }));
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	<div style="padding:16px;display:flex;flex-direction:column;gap:12px">
		<div class="t-sechead"><h3>Mis elementos</h3></div>
		{#each list as item (item.id)}
			<a class="t-card t-card--photo" href="#elemento-{item.id}">
				<span class="ph" style="background:var({tints[item.id % tints.length]})"></span>
				<h4>{item.name}</h4>
				<p>${item.price}.00 · Disponible</p>
			</a>
		{/each}
	</div>
	<Sheet bind:open={sheet} title="Editar elemento" closeLabel="Cerrar">
		<form id="item" style="display:flex;flex-direction:column;gap:16px" onsubmit={(event) => { event.preventDefault(); sheet = false; }}>
		<div class="t-field">
			<label class="t-label" for="l-name">Nombre</label>
			<input id="l-name" class="t-input" value="Elemento uno" />
		</div>
		<div class="t-field">
			<label class="t-label" for="l-price">Monto</label>
			<div class="t-affix"><span class="pre">$</span><input id="l-price" class="t-input" inputmode="decimal" value="45.00" /></div>
		</div>
		</form>
		{#snippet footer()}<Button block type="submit" form="item">Guardar</Button>{/snippet}
	</Sheet>
	<Dialog bind:open={question} destructive title="¿Eliminar este elemento?" message="Se quita de tu cuenta y no se puede deshacer." confirmLabel="Eliminar" cancelLabel="Cancelar" />
	<Toast {toast} />
</div>
