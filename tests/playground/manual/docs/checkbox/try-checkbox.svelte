<script lang="ts">
	import Checkbox from '../../../../../components/Checkbox/Checkbox.svelte';
	import Link from '../../../../../components/Link/Link.svelte';

	let { checked = false, links = false, ...props }: { checked?: boolean; links?: boolean; [prop: string]: any } = $props();
</script>

{#if links}
	<Checkbox {...props} bind:checked>
		Acepto los <Link inline href="#terminos">términos</Link> y el <Link inline href="#privacidad">aviso de privacidad</Link>
	</Checkbox>
{:else}
	<Checkbox {...props} bind:checked />
{/if}
