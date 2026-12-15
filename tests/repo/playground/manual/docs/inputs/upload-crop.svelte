<script lang="ts">
	import CropFrame from '../../../../../../components/CropFrame/CropFrame.svelte';

	const photo = new File(
		['<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><rect width="600" height="400" fill="#315f4a"/><circle cx="300" cy="200" r="120" fill="#e8c872"/><circle cx="90" cy="90" r="40" fill="#c96f4a"/></svg>'],
		'foto.svg',
		{ type: 'image/svg+xml' }
	);
</script>

<div style="max-width:328px">
	<CropFrame file={photo} label="Mueve la foto" zoomInLabel="Acercar" zoomOutLabel="Alejar" />
</div>
