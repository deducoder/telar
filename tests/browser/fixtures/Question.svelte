<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from '../../../components/Button/Button.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';

	// A question as a product arranges it in the zones of Dialog: what it asks in the head, what happens in the content and its answers in the
	// foot, the one that confirms last. A destructive answer never takes the first focus: alone, the focus starts on what it asks.
	// `send`: what else the button that confirms takes, as where it sends a form
	interface Props {
		open?: boolean;
		title: string;
		message: string | Snippet;
		yes: string;
		no?: string;
		destructive?: boolean;
		send?: Record<string, unknown>;
		onyes?: () => void;
		onno?: () => void;
	}
	let { open = $bindable(false), title, message, yes, no, destructive = false, send, onyes, onno }: Props = $props();
	const alone = $derived(destructive && !no);
</script>

<Dialog bind:open role="alertdialog" label={title} beforeclose={() => onno?.()}>
	{#snippet header()}<h4 style="text-align:center" tabindex={alone ? -1 : undefined} data-initial={alone ? '' : undefined}>{title}</h4>{/snippet}
	{#if typeof message === 'string'}<p style="margin:0;text-align:center">{message}</p>{:else}{@render message()}{/if}
	{#snippet footer()}
		<div class="t-decide">
			{#if no}<Button variant="secondary" data-initial={destructive ? '' : undefined} onclick={() => { open = false; onno?.(); }}>{no}</Button>{/if}
			<Button variant={destructive ? 'destructive' : 'primary'} data-initial={destructive ? undefined : ''} {...send} onclick={() => { open = false; onyes?.(); }}>{yes}</Button>
		</div>
	{/snippet}
</Dialog>
