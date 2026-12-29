<script lang="ts" module>
	export const piece = {
		title: 'File upload',
		board: 'File upload',
		states: ['Empty', 'Drop zone', 'In rows', 'Uploading', 'Failed', 'Not accepted', 'Grid', 'Photo', 'Photo in its states', 'Round', 'Compact', 'Hover', 'Pressed', 'Focus', 'Dragging over', 'Disabled', 'Long text'],
		checks: {
			'Empty': '.t-file > .t-label ~ .t-btn--secondary.t-file-add',
			'Drop zone': '.t-file-zone > .t-ico',
			'In rows': '.t-file-rows > li + li > .t-file-lead > img',
			'Uploading': '.t-file-bar[role="progressbar"][aria-valuenow="64"]',
			'Failed': '.t-file-text > .is-error > .t-file-again',
			'Not accepted': '.t-help--error > .t-ico',
			'Grid': '.t-file-grid > li:last-child > .t-file-zone',
			'Photo': '.t-file--photo .t-upload[aria-haspopup="menu"] > .img',
			'Photo in its states': '.t-file--photo .t-file-retry',
			'Round': '.t-file--photo .t-upload--round > .img',
			'Compact': '.t-file--compact .t-file-one--square > .t-img',
			'Hover': '.t-file-zone.is-hover',
			'Pressed': '.t-file-zone.is-active',
			'Focus': '.t-file-zone.is-focus',
			'Dragging over': '.t-file.is-drop > .t-file-zone',
			'Disabled': '.t-file-add.is-disabled',
			'Long text': '.t-file-name > [aria-hidden]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import FileUpload from '../../../components/FileUpload/FileUpload.svelte';

	const FRONT = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23a9bfd0'/%3E%3Cpath fill='%23f3e9d8' d='M16 40h68v44H16z'/%3E%3Cpath fill='%23c8643c' d='M12 24h76l4 18H8z'/%3E%3Cpath fill='%237a5a43' d='M54 52h18v32H54z'/%3E%3C/svg%3E";
	const DETAIL = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23d9c3a5'/%3E%3Ccircle cx='50' cy='52' r='36' fill='%23fbf7ef'/%3E%3Ccircle cx='50' cy='52' r='20' fill='%23c8643c'/%3E%3C/svg%3E";
	const INSIDE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23b9c7c0'/%3E%3Cpath fill='%23fbf7ef' d='M26 38h44v20q0 18-22 18T26 58z'/%3E%3Cellipse cx='48' cy='38' rx='22' ry='6' fill='%236b4630'/%3E%3C/svg%3E";
	const CLIP = 'M720-330q0 104-73 177T470-80q-104 0-177-73t-73-177v-370q0-75 52.5-127.5T400-880q75 0 127.5 52.5T580-700v350q0 46-32 78t-78 32q-46 0-78-32t-32-78v-370h80v370q0 13 8.5 21.5T470-320q13 0 21.5-8.5T500-350v-350q-1-42-29.5-71T400-800q-42 0-71 29t-29 71v370q-1 71 49 120.5T470-160q70 0 119-49.5T640-330v-390h80v390Z';

	const contract = { name: 'Contrato de renta 2026.pdf', size: 1_240_000 };
	const front = { name: 'Fachada.jpg', size: 3_100_000, image: FRONT };
	const detail = { name: 'Detalle.jpg', size: 2_200_000, image: DETAIL };
	const inside = { name: 'Interior.jpg', size: 1_800_000, image: INSIDE };
	const failed = 'No se subió.';

	/** What is touched of each one, held in a state of the pointer or the keyboard. */
	const held = (name: string) => (line: HTMLElement) => {
		for (const one of line.querySelectorAll('.t-file-add')) one.classList.add(name);
	};
	const dragged = (line: HTMLElement) => {
		for (const one of line.querySelectorAll('.t-file')) one.classList.add('is-drop');
	};
</script>

<State name="Empty"><FileUpload label="Contrato" hint="PDF o foto, hasta 5 MB." /></State>
<State name="Drop zone"><FileUpload label="Documentos" hint="PDF o foto, hasta 5 MB cada uno." multiple dropzone /></State>
<State name="In rows"><FileUpload label="Documentos" multiple files={[contract, front]} /></State>
<State name="Uploading"><FileUpload label="Documentos" multiple files={[contract, { ...front, progress: 64 }]} /></State>
<State name="Failed"><FileUpload label="Documentos" multiple files={[contract, { ...front, error: failed }]} onretry={() => {}} /></State>
<State name="Not accepted"><FileUpload label="Contrato" error="«Video.mov» no se puede usar. PDF o foto, hasta 5 MB." /></State>
<State name="Grid"><FileUpload label="Fotos del local" multiple grid dropzone files={[front, { ...inside, progress: 48 }, { ...detail, error: failed }, { ...contract }]} onretry={() => {}} /></State>
<State name="Photo"><div class="line"><FileUpload label="Foto principal" photo /><FileUpload label="Foto principal" photo dropzone /><FileUpload label="Foto principal" photo files={[detail]} /><FileUpload label="Foto principal" photo large files={[detail]} /></div></State>
<State name="Photo in its states"><div class="line"><FileUpload label="Foto principal" photo files={[{ ...detail, progress: 70 }]} /><FileUpload label="Foto principal" photo files={[{ ...detail, error: failed }]} onretry={() => {}} /></div></State>
<State name="Round"><div class="line"><FileUpload label="Foto de perfil" photo shape="round" /><FileUpload label="Foto de perfil" photo shape="round" files={[front]} /></div></State>
<State name="Compact"><div class="line"><FileUpload label="Recibo" compact /><FileUpload label="Adjuntar" compact icon={CLIP} /><FileUpload label="Recibo" compact files={[{ ...contract, progress: 64 }]} /><FileUpload label="Recibo" compact files={[contract]} /><FileUpload label="Recibo" compact files={[{ ...contract, error: failed }]} onretry={() => {}} /><FileUpload label="Foto" compact photo files={[detail]} /></div></State>
<State name="Hover"><div class="line" {@attach held('is-hover')}><FileUpload label="Contrato" /><FileUpload label="Foto" photo /><FileUpload label="Recibo" compact /><FileUpload label="Documentos" dropzone /></div></State>
<State name="Pressed"><div class="line" {@attach held('is-active')}><FileUpload label="Contrato" /><FileUpload label="Foto" photo /><FileUpload label="Recibo" compact /><FileUpload label="Documentos" dropzone /></div></State>
<State name="Focus"><div class="line" {@attach held('is-focus')}><FileUpload label="Contrato" /><FileUpload label="Foto" photo /><FileUpload label="Recibo" compact /><FileUpload label="Documentos" dropzone /></div></State>
<State name="Dragging over"><div class="line" style="padding-block:8px" {@attach dragged}><FileUpload label="Contrato" /><FileUpload label="Foto" photo /><FileUpload label="Recibo" compact /><FileUpload label="Documentos" dropzone /></div></State>
<State name="Disabled"><div class="line"><FileUpload label="Contrato" disabled disabledReason="Lo sube quien administra." /><FileUpload label="Foto" photo disabled disabledReason="Se cambia después." /><FileUpload label="Recibo" compact disabled /></div></State>
<State name="Long text"><div style="width:260px"><FileUpload label="Documentos" multiple files={[{ name: 'Contrato de arrendamiento firmado 2026.pdf', size: 1_240_000 }, { name: 'Un nombre largo que no cabe.jpg', error: 'La conexión se cortó antes de terminar.' }]} onretry={() => {}} /></div></State>

<style>
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 24px;
	}
</style>
