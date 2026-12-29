<script lang="ts">
	import FileUpload, { type FileItem } from '../../../../../components/FileUpload/FileUpload.svelte';
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';

	const CLIP = 'M720-330q0 104-73 177T470-80q-104 0-177-73t-73-177v-370q0-75 52.5-127.5T400-880q75 0 127.5 52.5T580-700v350q0 46-32 78t-78 32q-46 0-78-32t-32-78v-370h80v370q0 13 8.5 21.5T470-320q13 0 21.5-8.5T500-350v-350q-1-42-29.5-71T400-800q-42 0-71 29t-29 71v370q-1 71 49 120.5T470-160q70 0 119-49.5T640-330v-390h80v390Z';

	let files = $state<FileItem[]>([]);
	let message = $state('');
	let refused = $state('');
</script>

<form style="display:flex;align-items:center;gap:8px" onsubmit={(event) => { event.preventDefault(); files = []; message = ''; }}>
	<FileUpload compact label="Adjuntar" icon={CLIP} accept="application/pdf,image/*" maxBytes={5_000_000} bind:files onselect={() => (refused = '')} onreject={(why) => (refused = why)} />
	<input class="t-input" style="flex:1;min-width:0" aria-label="Mensaje" placeholder="Escribe un mensaje" bind:value={message} />
	<IconButton label="Enviar" type="submit"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-160v-640l760 320-760 320Zm80-120 474-200-474-200v140l240 60-240 60v140Zm0 0v-400 400Z" /></svg></IconButton>
</form>
<p class="t-help" role="status">{refused || files[0]?.name}</p>
