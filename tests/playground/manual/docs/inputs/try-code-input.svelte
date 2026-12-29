<script lang="ts">
	import CodeInput from '../../../../../components/CodeInput/CodeInput.svelte';

	let { value = '', ...props }: { value?: string; [prop: string]: any } = $props();
</script>

{#if props.describedby}
	<CodeInput label="Código" {...props} bind:value />
	<p class="t-help" id={props.describedby} style="margin:8px 0 0">Ese código ya se usó ayer.</p>
{:else}
	<CodeInput label="Código" {...props} bind:value />
{/if}
