<script module lang="ts">
	/** What the person left open, for as long as the page stays loaded. */
	const remembered = new Map<string, boolean>();
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		title: string;
		count?: number | string;
		/** What is chosen, in words ("Todos"), shown after the title instead of a count. */
		summary?: string;
		/** Give it an id to remember its state while the person stays on the screen. */
		id?: string;
		open?: boolean;
		children: Snippet;
	}

	let { title, count, summary, id, open = $bindable(false), children }: Props = $props();

	const uid = $props.id();
	const CHEVRON = 'M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z';

	if (id && remembered.has(id)) open = remembered.get(id)!;

	function toggle() {
		open = !open;
		if (id) remembered.set(id, open);
	}
</script>

<section class="t-disc-s">
	<button type="button" class="t-disc" aria-expanded={open} aria-controls="{uid}-body" onclick={toggle}>
		<span class="t-disc-t">{title}{#if summary !== undefined}{' '}<i>· {summary}</i>{:else if count !== undefined}{' '}<i>{count}</i>{/if}</span>
		<span class="t-disc-i">
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
		</span>
	</button>
	<div
		style:display="grid"
		style:grid-template-rows={open ? '1fr' : '0fr'}
		style:transition="grid-template-rows var(--motion-base, 200ms) var(--ease-fold)"
		style:margin-top={open ? undefined : '-16px'}
	>
		<div id="{uid}-body" class="t-disc-body" style:overflow="hidden" style:min-height="0" {...open ? {} : { inert: true }}>
			{@render children()}
		</div>
	</div>
</section>
