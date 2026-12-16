<script lang="ts" module>
	export const piece = {
		title: 'Upload',
		board: '08 Images',
		states: [
			'Empty',
			'Uploading',
			'With image',
			'With error',
			'Round',
			'Large',
			'Changed in its own page',
			'Crop frame'
		],
		checks: {
			'Empty': 'button.t-upload ~ *, .t-upload .in',
			'Uploading': '.t-upload.is-busy[role="progressbar"][aria-valuenow="45"] .bar > i',
			'With image': 'button.t-upload[aria-haspopup="menu"] > img.t-img',
			'With error': 'button.t-upload.is-error',
			'Round': '.t-upload-wrap--center .t-upload--round',
			'Large': '.t-upload-wrap--center .t-upload--large',
			'Changed in its own page': 'a.t-upload[href] > img.t-img + .t-upload-ov',
			'Crop frame': '.t-crop > .t-crop-view[role="group"] > .t-crop-img + .t-crop-ring'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Upload from '../../../../components/Upload/Upload.svelte';
	import CropFrame from '../../../../components/CropFrame/CropFrame.svelte';

	const PHOTO = new File(
		['<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#315f4a"/><circle cx="300" cy="200" r="120" fill="#e8c872"/><circle cx="90" cy="90" r="40" fill="#c96f4a"/></svg>'],
		'foto.svg',
		{ type: 'image/svg+xml' }
	);
</script>

<State name="Empty"><Upload accept="image/*" emptyLabel="Agregar" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" hint="JPG o PNG, hasta 5 MB" /></State>
<State name="Uploading"><Upload accept="image/*" emptyLabel="Agregar" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" progress={45} /></State>
<State name="With image"><Upload onremove={() => {}} accept="image/*" emptyLabel="Agregar" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" /></State>
<State name="With error"><Upload accept="image/*" emptyLabel="Agregar" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" error="No se pudo subir la foto" retryLabel="Reintentar" /></State>
<State name="Round"><Upload onremove={() => {}} accept="image/*" emptyLabel="Agregar" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" round centered image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" /></State>
<State name="Large"><div style="display:flex;flex-direction:column;gap:24px"><Upload accept="image/*" emptyLabel="Agregar" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" hint="PNG o JPG, hasta 2 MB" large /><Upload accept="image/*" emptyLabel="Agregar" editLabel="Cambiar" editAriaLabel="Cambiar foto" chooseAnotherLabel="Elegir otra" removeLabel="Quitar foto" progressLabel="Subiendo foto" rejectedText="Ese archivo no es una imagen" hint="PNG o JPG, hasta 2 MB" large image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" /></div></State>
<State name="Changed in its own page"><Upload accept="image/*" emptyLabel="Agregar" editLabel="Cambiar" editAriaLabel="Cambiar logotipo" chooseAnotherLabel="Elegir otro" removeLabel="Quitar logotipo" progressLabel="Subiendo logotipo" rejectedText="Ese archivo no es una imagen" round href="#cambiar-logotipo" image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" /></State>
<State name="Crop frame"><div style="width:328px"><CropFrame file={PHOTO} label="Mueve la foto" zoomInLabel="Acercar" zoomOutLabel="Alejar" /></div></State>
