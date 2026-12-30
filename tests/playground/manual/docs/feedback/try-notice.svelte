<script lang="ts">
	import Notice from '../../../../../components/Notice/Notice.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<Notice {...props} />
