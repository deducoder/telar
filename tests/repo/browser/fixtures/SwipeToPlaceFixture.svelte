<script lang="ts">
	// The lines of an order that is adjusted: a line slid away leaves its place with Deshacer until another is removed or the place
	// is closed, as when the person leaves the screen. Line three is removed with a button of its own, as with the minus of its stepper at 1
	import RemovedPlace from '../../../../components/RemovedPlace/RemovedPlace.svelte';
	import SwipeRemove from '../../../../components/SwipeRemove/SwipeRemove.svelte';

	let { theme = 'light' }: { theme?: string } = $props();

	const w = window as unknown as { __removed: string[] };
	w.__removed = [];

	const all = [
		{ id: 'one', name: 'Elemento uno', detail: '', price: '$60' },
		{ id: 'two', name: 'Elemento con un nombre bastante largo que ocupa tres renglones', detail: 'Un detalle también largo que no cabe en un renglón', price: '$124' },
		{ id: 'three', name: 'Elemento tres', detail: 'Detalle breve', price: '$42' },
		{ id: 'four', name: 'Elemento cuatro', detail: '', price: '$18' }
	];
	let lines = $state([...all]);
	let gap = $state<string | null>(null);

	function remove(id: string) {
		close();
		w.__removed.push(id);
		gap = id;
	}
	function close() {
		if (!gap) return;
		const id = gap;
		lines = lines.filter((line) => line.id !== id);
		gap = null;
	}
</script>

{#snippet body(line: (typeof all)[number])}
	<span class="t-img t-img--thumb"></span>
	<div class="t-li-b">
		<div class="t-li-r"><span class="t-li-t"><span>{line.name}</span>{#if line.detail}<small>{line.detail}</small>{/if}</span><span class="t-li-p">{line.price}</span></div>
		<div class="t-stepper t-stepper--small">
			<button type="button" aria-label="Menos"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg></button>
			<output>1</output>
			<button type="button" aria-label="Más"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
		</div>
	</div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px 16px;min-height:1600px">
	<div style="display:flex;gap:8px">
		<button type="button" id="leave" class="t-btn t-btn--secondary" onclick={close}>Cerrar el hueco</button>
		<button type="button" id="rm-three" class="t-btn t-btn--secondary" onclick={() => remove('three')}>Quitar tres</button>
	</div>
	<div class="t-li-cards" id="cards" style="margin-top:16px">
		{#each lines as line (line.id)}
			{#if gap === line.id}
				<RemovedPlace shape="line" swiped={line.id !== 'three'} undoLabel="Deshacer" undoName="Deshacer quitar {line.name}" removedLabel="Quitado" onundo={() => (gap = null)} onclose={close}>
					{@render body(line)}
				</RemovedPlace>
			{:else}
				<SwipeRemove removeName="Quitar {line.name}" onremove={() => remove(line.id)}>
					<div class="t-li t-li--edit" id={line.id}>{@render body(line)}</div>
				</SwipeRemove>
			{/if}
		{/each}
	</div>
</div>
