<script lang="ts">
	import Skeleton from '../../../../../components/Skeleton/Skeleton.svelte';
</script>

<div style="display:flex;flex-direction:column" aria-busy="true">
	<Skeleton shape="line" style="margin-block:6px" />
	<Skeleton shape="line" style="margin-block:6px" />
	<Skeleton shape="line" style="margin-block:6px" />
	<Skeleton shape="line" width="60%" style="margin-block:6px" />
</div>
