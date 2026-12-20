<script lang="ts">
	import SwipeRemove from '../../../../components/SwipeRemove/SwipeRemove.svelte';

	// With remove=keep the product does not take the line away, as when the server refuses it
	let { theme = 'light', remove = 'take' }: { theme?: string; remove?: string } = $props();

	const w = window as unknown as { __removed: string[]; __taps: number };
	w.__removed = [];
	w.__taps = 0;

	const all = [
		{ id: 'one', name: 'Elemento uno', price: '$60', off: false },
		{ id: 'two', name: 'Elemento dos', price: '$18', off: false },
		{ id: 'three', name: 'Elemento tres', price: '$42', off: true }
	];
	// As a product does: what is removed leaves the list, and Reponer brings every line back to try again
	let lines = $state([...all]);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px 16px;min-height:1600px">
	<div style="display:flex;gap:8px">
		<button type="button" id="outside" class="t-btn t-btn--secondary" onclick={() => w.__taps++}>Fuera</button>
		<button type="button" id="again" class="t-btn t-btn--secondary" onclick={() => (lines = [...all])}>Reponer</button>
	</div>
	<div class="t-li-cards" id="cards" style="margin-top:16px">
		{#each lines as line (line.id)}
			<SwipeRemove removeName={`Quitar ${line.name}`} onremove={() => {
					w.__removed.push(line.id);
					if (remove === 'take') lines = lines.filter((one) => one.id !== line.id);
				}}>
				<div class="t-li t-li--edit" class:is-off={line.off} id={line.id}>
					<span class="t-img t-img--thumb"></span>
					<div class="t-li-b">
						<div class="t-li-r"><span class="t-li-t"><span>{line.name}</span></span><span class="t-li-p">{line.price}</span></div>
						<div class="t-stepper t-stepper--small">
							<button type="button" aria-label="Menos" disabled={line.off}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg></button>
							<output>2</output>
							<button type="button" aria-label="Más" disabled={line.off}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
						</div>
					</div>
				</div>
			</SwipeRemove>
		{/each}
	</div>
</div>
