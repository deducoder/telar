<script lang="ts">
	import Switch from '../../../../../components/Switch/Switch.svelte';

	let { checked = false, ...props }: { checked?: boolean; [prop: string]: any } = $props();
</script>

<div class="t-group">
	<Switch label="Recibir avisos" {...props} bind:checked />
</div>
