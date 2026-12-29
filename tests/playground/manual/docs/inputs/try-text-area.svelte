<script lang="ts">
	import TextArea from '../../../../../components/TextArea/TextArea.svelte';

	let { value = '', ...props }: { value?: string; [prop: string]: any } = $props();
</script>

<TextArea label="Notas" {...props} bind:value />
