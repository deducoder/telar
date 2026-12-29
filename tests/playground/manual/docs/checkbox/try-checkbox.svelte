<script lang="ts">
	import Checkbox from '../../../../../components/Checkbox/Checkbox.svelte';

	let { checked = false, links = false, ...props }: { checked?: boolean; links?: boolean; [prop: string]: any } = $props();
</script>

{#if links}
	<Checkbox {...props} bind:checked>
		Acepto los <a class="t-link t-link--inline" href="#terminos">términos</a> y el <a class="t-link t-link--inline" href="#privacidad">aviso de privacidad</a>
	</Checkbox>
{:else}
	<Checkbox {...props} bind:checked />
{/if}
