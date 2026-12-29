<script lang="ts">
	import Link from '../../../../../components/Link/Link.svelte';

	let { place = 'alone', ...props }: { place?: string; [prop: string]: any } = $props();
</script>

{#if place === 'text'}
	<p style="margin:0;font:400 16px/24px var(--font-text)">
		Lee los
		<Link {...props}>
			términos de uso
		</Link>
		antes de seguir.
	</p>
{:else}
	<Link {...props}>
		Ver los términos de uso
	</Link>
{/if}
