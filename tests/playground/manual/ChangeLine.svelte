<script lang="ts">
	import Link from '../../../components/Link/Link.svelte';
	import { inline } from './changelog';

	let { line }: { line: string } = $props();
</script>

{#each inline(line) as piece, at (at)}{#if 'code' in piece}<code>{piece.code}</code>{:else if piece.href}<Link inline href={piece.href}>{piece.text}</Link>{:else}{piece.text}{/if}{/each}
