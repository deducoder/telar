<script lang="ts">
	import QrCode from '../../../../../components/QrCode/QrCode.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<QrCode {...props} />
