<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Field from '../../../../../components/Field/Field.svelte';
	import FileUpload, { type FileItem } from '../../../../../components/FileUpload/FileUpload.svelte';

	let files = $state<FileItem[]>([]);
	let sent = $state('');

	function send(event: SubmitEvent) {
		event.preventDefault();
		const count = new FormData(event.currentTarget as HTMLFormElement).getAll('documents').filter((one) => (one as File).name).length;
		sent = count === 1 ? 'Se envió con 1 archivo.' : `Se envió con ${count} archivos.`;
	}
</script>

<form style="display:flex;flex-direction:column;gap:24px" onsubmit={send}>
	<Field label="Nombre del negocio" name="business" />
	<FileUpload label="Documentos" name="documents" hint="PDF o foto, hasta 5 MB cada uno." accept="application/pdf,image/*" maxBytes={5_000_000} multiple max={3} bind:files />
	<div style="display:flex;align-items:center;gap:16px">
		<Button type="submit">Enviar</Button>
		<p class="t-help" role="status">{sent}</p>
	</div>
</form>
