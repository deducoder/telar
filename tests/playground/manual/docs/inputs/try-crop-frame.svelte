<script lang="ts">
	import CropFrame from '../../../../../components/CropFrame/CropFrame.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<div style="max-width:328px;margin-inline:auto">
	<CropFrame {...props} label="Mueve la foto" zoomInLabel="Acercar" zoomOutLabel="Alejar" />
</div>
