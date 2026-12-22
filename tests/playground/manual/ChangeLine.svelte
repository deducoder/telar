<script lang="ts">
	import { inline } from './changelog';

	let { line }: { line: string } = $props();
</script>

{#each inline(line) as piece, at (at)}{#if 'code' in piece}<code>{piece.code}</code>{:else if piece.href}<a class="t-link" href={piece.href}>{piece.text}</a>{:else}{piece.text}{/if}{/each}
