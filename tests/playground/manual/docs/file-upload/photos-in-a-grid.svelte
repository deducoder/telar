<script lang="ts">
	import FileUpload, { type FileItem } from '../../../../../components/FileUpload/FileUpload.svelte';

	const FRONT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23a9bfd0'/%3E%3Cpath fill='%23f3e9d8' d='M16 40h68v44H16z'/%3E%3Cpath fill='%23c8643c' d='M12 24h76l4 18H8z'/%3E%3Cpath fill='%237a5a43' d='M54 52h18v32H54z'/%3E%3C/svg%3E";
	const DETAIL = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23d9c3a5'/%3E%3Ccircle cx='50' cy='52' r='36' fill='%23fbf7ef'/%3E%3Ccircle cx='50' cy='52' r='20' fill='%23c8643c'/%3E%3C/svg%3E";
	const INSIDE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23b9c7c0'/%3E%3Cpath fill='%23fbf7ef' d='M26 38h44v20q0 18-22 18T26 58z'/%3E%3Cellipse cx='48' cy='38' rx='22' ry='6' fill='%236b4630'/%3E%3C/svg%3E";

	let files = $state<FileItem[]>([
		{ name: 'Fachada.jpg', image: FRONT },
		{ name: 'Detalle.jpg', image: DETAIL },
		{ name: 'Interior.jpg', image: INSIDE }
	]);
</script>

<FileUpload label="Fotos del local" hint="JPG o PNG, hasta 5 MB cada una." accept="image/jpeg,image/png" maxBytes={5_000_000} multiple max={6} grid dropzone bind:files />
