<script lang="ts">
	import RemovedPlace from '../../../../../../components/RemovedPlace/RemovedPlace.svelte';
	import SwipeRemove from '../../../../../../components/SwipeRemove/SwipeRemove.svelte';

	const all = [
		{ id: 'one', name: 'Elemento uno', detail: 'Detalle breve · Otro detalle', price: '$60', count: 2 },
		{ id: 'two', name: 'Elemento dos', detail: '', price: '$18', count: 1 },
		{ id: 'three', name: 'Elemento tres', detail: 'Detalle breve', price: '$42', count: 3 }
	];
	let lines = $state([...all]);
	// One place at a time: removing another line closes the one before
	let gap = $state<string | null>(null);

	function remove(id: string) {
		close();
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
		<div class="t-li-r">
			<span class="t-li-t"><span>{line.name}</span>{#if line.detail}<small>{line.detail}</small>{/if}</span>
			<span class="t-li-p">{line.price}</span>
		</div>
		<div class="t-stepper t-stepper--small">
			<button aria-label="Menos"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg></button>
			<output>{line.count}</output>
			<button aria-label="Más"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
		</div>
	</div>
{/snippet}

<div class="t-section">
	<h4>Elementos</h4>
	<div class="t-li-cards">
		{#each lines as line (line.id)}
			{#if gap === line.id}
				<RemovedPlace shape="line" swiped undoLabel="Deshacer" undoName="Deshacer quitar {line.name}" removedLabel="Quitado" onundo={() => (gap = null)} onclose={close}>
					{@render body(line)}
				</RemovedPlace>
			{:else}
				<SwipeRemove removeName="Quitar {line.name}" onremove={() => remove(line.id)}>
					<div class="t-li t-li--edit">{@render body(line)}</div>
				</SwipeRemove>
			{/if}
		{/each}
	</div>
	<button type="button" class="t-btn t-btn--text t-btn--small" onclick={() => ((gap = null), (lines = [...all]))}>Reponer</button>
</div>
