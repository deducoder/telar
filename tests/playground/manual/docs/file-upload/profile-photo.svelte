<script lang="ts">
	import Field from '../../../../../components/Field/Field.svelte';
	import FileUpload, { type FileItem } from '../../../../../components/FileUpload/FileUpload.svelte';

	let files = $state<FileItem[]>([{ name: 'Fachada.jpg', image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23a9bfd0'/%3E%3Cpath fill='%23f3e9d8' d='M16 40h68v44H16z'/%3E%3Cpath fill='%23c8643c' d='M12 24h76l4 18H8z'/%3E%3Cpath fill='%237a5a43' d='M54 52h18v32H54z'/%3E%3C/svg%3E" }]);
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<FileUpload label="Foto de perfil" hint="JPG o PNG, hasta 5 MB." accept="image/jpeg,image/png" maxBytes={5_000_000} photo shape="round" crop bind:files />
	<Field label="Nombre" name="name" value="Negocio uno" />
</div>
