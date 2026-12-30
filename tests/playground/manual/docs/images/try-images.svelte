<script lang="ts">
	import LazyImage from '../../../../../components/LazyImage/LazyImage.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<!-- The image takes the width of its box -->
<div style="width:100%;max-width:240px;margin:0 auto">
	<LazyImage {...props} alt="Elemento uno sobre una mesa" />
</div>
