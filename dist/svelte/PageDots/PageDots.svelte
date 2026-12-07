<script lang="ts">
	import '../shared/hold.js';

	interface Props {
		/** How many cards the full-width row right before it has (`CardRow` with `full`). With fewer than two there are no dots. */
		count: number;
		/** What a screen reader hears of the place of each card, like "1 de 3". */
		position: (n: number, total: number) => string;
	}

	let { count, position }: Props = $props();

	const uid = $props.id();
	let dots = $state<HTMLElement>();
	// Without script the first one is the current one, and the row still slides
	let current = $state(0);

	// The dots follow the row before them: the card on screen is the one its scroll stops at
	$effect(() => {
		const row = dots?.previousElementSibling as HTMLElement | null;
		if (!row) return;
		const cards = [...row.children] as HTMLElement[];
		// Each card says its place of how many there are; the dots themselves are not read
		cards.forEach((card, at) => card.setAttribute('aria-describedby', [card.getAttribute('aria-describedby'), `${uid}-${at}`].filter(Boolean).join(' ')));
		const follow = () => {
			const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 0;
			// A row not laid out yet has no step: it is on its first card
			current = step > 0 ? Math.min(count - 1, Math.max(0, Math.round(row.scrollLeft / step))) : 0;
		};
		follow();
		row.addEventListener('scroll', follow, { passive: true });
		return () => {
			row.removeEventListener('scroll', follow);
			cards.forEach((card, at) => {
				const rest = (card.getAttribute('aria-describedby') ?? '').split(' ').filter((id) => id && id !== `${uid}-${at}`);
				if (rest.length) card.setAttribute('aria-describedby', rest.join(' '));
				else card.removeAttribute('aria-describedby');
			});
		};
	});
</script>

{#if count > 1}
	<!-- Not buttons: the row changes by sliding -->
	<div class="t-dots" aria-hidden="true" bind:this={dots}>
		{#each { length: count }, at (at)}<span aria-current={at === current ? 'true' : 'false'}></span>{/each}
		{#each { length: count }, at (at)}<span id="{uid}-{at}" hidden>{position(at + 1, count)}</span>{/each}
	</div>
{/if}
