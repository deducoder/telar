<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import { product } from '../product';

	// A task that asks before it closes, with a second Dialog. `place`: where the question is written, `before`, `after` or `inside` the task.
	// `order`: which of the two the product closes first, `question` or `task`, or `later` for the question once the test answers. `asks`: `no` keeps the task open and
	// asks nothing, `late` asks once the test answers
	let { theme = 'light', place = 'after', order = 'question', asks = 'yes' }: { theme?: string; place?: string; order?: string; asks?: string } = $props();
	let task = $state(false);
	let question = $state(false);

	function leave() {
		if (order === 'question') {
			question = false;
			task = false;
		} else {
			task = false;
			if (order === 'later') product().then(() => (question = false));
			else question = false;
		}
	}
</script>

{#snippet ask()}
	<Dialog bind:open={question} role="alertdialog" label="¿Salir sin guardar?">
		<p id="says">Se pierde lo que escribiste.</p>
		{#snippet footer()}
			<button type="button" id="stay" onclick={() => (question = false)}>Seguir</button>
			<button type="button" id="leave" onclick={leave}>Salir</button>
		{/snippet}
	</Dialog>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh">
	<button type="button" id="open" onclick={() => (task = true)}>Editar</button>
	{#if place === 'before'}{@render ask()}{/if}
	<Dialog
		bind:open={task}
		label="Editar"
		beforeclose={() => {
			if (asks === 'yes') question = true;
			if (asks === 'late') product().then(() => (question = true));
			return false;
		}}
	>
		<input id="name" /><input id="note" />
		{#if place === 'inside'}{@render ask()}{/if}
	</Dialog>
	{#if place === 'after'}{@render ask()}{/if}
</div>
