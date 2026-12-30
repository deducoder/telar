<script lang="ts">
	import WideRows from '../../../../../components/WideRows/WideRows.svelte';

	let { current = '', ...props }: { current?: string; [prop: string]: any } = $props();
</script>

<WideRows {current} onopen={(id: string) => (current = id)} {...props} />
