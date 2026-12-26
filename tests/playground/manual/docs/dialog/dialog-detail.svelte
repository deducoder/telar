<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';

	let open = $state(false);
</script>

<Button variant="secondary" onclick={() => (open = true)}>Ver elemento</Button>
<Dialog bind:open label="Elemento uno" width={1024}>
	{#snippet header()}
		<div class="head">
			<h2>Elemento uno</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Opciones">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>
			</button>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
	{/snippet}
	<div class="two">
		<section>
			<h3>Descripción</h3>
			<p>Aquí va lo que el producto quiera contar del elemento: texto, una tabla, una lista o una conversación.</p>
			<h3>Notas</h3>
			<textarea class="t-input" aria-label="Notas" placeholder="Escribe una nota"></textarea>
		</section>
		<aside>
			<h3>Detalles</h3>
			<dl>
				<dt>Precio</dt><dd>$120</dd>
				<dt>Categoría</dt><dd>General</dd>
				<dt>Disponible desde</dt><dd>22 de diciembre</dd>
			</dl>
		</aside>
	</div>
</Dialog>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
	.two{ display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:32px}
	.two>*{ display:grid;gap:12px;align-content:start}
	h3,p,dl,dd{ margin:0}
	h3{ font:500 16px/24px var(--font-text)}
	p,dt{ color:var(--text-muted)}
	textarea{ height:96px;padding:12px 16px}
	dl{ display:grid;gap:4px}
	dt{ font-size:13px;line-height:18px}
	dd{ margin-bottom:8px}
	@media (max-width:760px){ .two{ grid-template-columns:minmax(0,1fr)}}
</style>
