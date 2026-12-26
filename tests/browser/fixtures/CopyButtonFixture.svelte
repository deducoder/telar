<script lang="ts">
	import CopyButton from '../../../components/CopyButton/CopyButton.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	let modal: HTMLDialogElement;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;display:flex;flex-direction:column;gap:16px">
	<div style="display:flex;align-items:center;gap:16px"><CopyButton id="copy" value="hola@example.com" label="Copiar" /><span id="beside">hola@example.com</span></div>
	<div style="display:flex;align-items:center;gap:16px"><CopyButton id="long" value="hola@example.com" label="Copiar" copiedLabel="Ya está en tu portapapeles" /><span id="beside-long">Correo</span></div>
	<div class="t-group"><div class="t-line"><span>hola@example.com<small>Correo</small></span><CopyButton id="icon" iconOnly value="hola@example.com" label="Copiar correo" /></div></div>
	<button type="button" id="open" class="t-btn t-btn--secondary" onclick={() => modal.showModal()}>Compartir</button>
	<!-- A modal of the browser: nothing outside it takes the focus -->
	<dialog bind:this={modal} aria-label="Comparte tu código"><CopyButton id="inside" small value="MURAL-27" label="Copiar" /></dialog>
</div>
