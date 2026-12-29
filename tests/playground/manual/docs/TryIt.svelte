<script lang="ts">
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import CodeBlock from '../../../../components/CodeBlock/CodeBlock.svelte';
	import Select from '../../../../components/Select/Select.svelte';
	import Switch from '../../../../components/Switch/Switch.svelte';
	import { fresh, propsOf, settled } from '../attempt';
	import { codeOf } from '../attempt-code';
	import type { LoadedAttempt } from '../documents';
	import { ownMode } from '../own-mode.svelte';
	import ExampleBar from './ExampleBar.svelte';
	import Inset from './Inset.svelte';

	/** The example a person tries: the piece, a control for each of its options next to it, and the code of what is chosen now. */
	let { id, piece, loaded }: { id: string; piece: string; loaded: LoadedAttempt } = $props();

	const uid = $props.id();
	const Drawn = $derived(loaded.component);
	const attempt = $derived(loaded.attempt);
	// A component with no props has nothing to choose: its example takes the whole box
	const controls = $derived(attempt.picks.length + attempt.toggles.length > 0);
	let chosen = $state(untrack(() => fresh(loaded.attempt)));
	// Each time it is reset the piece is born again, as the page opened it
	let turn = $state(0);
	const now = $derived(settled(attempt, chosen));
	const props = $derived(propsOf(attempt, chosen));
	const form = $derived(`${turn} ${attempt.shape ? now.pick[attempt.shape] : ''}`);

	const mode = ownMode();

	const narrow = new MediaQuery('max-width: 719px');
	let open = $state(untrack(() => !narrow.current));
	let source = $state<string>();
	const load = async () => (source ??= await loaded.source());
	$effect(() => {
		if (open) void load();
	});
	const file = $derived(`${piece}.svelte`);
	const write = (from: string) => codeOf(from, props, attempt.names, file, attempt.parts);
	const example = $derived(source === undefined ? undefined : write(source));
	const text = () => example?.svelte ?? load().then((ready) => write(ready).svelte);

	function reset() {
		chosen = fresh(attempt);
		mode.reset();
		turn++;
	}
</script>

<div class="demo" id="demo-{id}" data-demo={id} data-try>
	<div class={['top', controls && !attempt.wide && 'beside']}>
		<Inset theme={mode.now} tall={attempt.tall} screen={attempt.screen}>{#key form}<Drawn {...props} />{/key}</Inset>
		{#if controls}
			<div class="panel" role="group" aria-label="Opciones de {piece}">
				{#each attempt.picks as { name, prop, options, off, only }, at (name)}
					{@const why = off?.(chosen)}
					{@const there = only?.(chosen)}
					<div class="t-line" class:is-off={why}>
						<span>{name}<small id="{uid}-{at}">{why || prop}</small></span>
						<Select compact align="end" label={name} disabled={!!why} aria-describedby="{uid}-{at}" options={options.filter(([one]) => there?.includes(one) ?? true).map(([one]) => ({ value: one, label: one }))} bind:value={() => now.pick[name], (next) => (chosen.pick[name] = next!)} />
					</div>
				{/each}
				{#each attempt.toggles as { name, prop, says, off } (name)}
					{@const why = off?.(chosen)}
					<Switch label={name} data-says={says && ''} detail={why || (says ? `${prop}\n${says(props)}` : prop)} disabled={!!why} bind:checked={() => now.on[name], (next) => (chosen.on[name] = next)} />
				{/each}
			</div>
		{/if}
	</div>
	<ExampleBar bind:open {text} onnear={load} onmode={mode.toggle} onreset={reset}>
		{#if example}
			<CodeBlock svelte={example.svelte} file={example.file} kind={example.kind} label="Código de {example.file}" compact={narrow.current} />
		{/if}
	</ExampleBar>
</div>

<style>
	/* Only the arrangement of Telar pieces: the example, its controls and its bar */
	.demo {
		container-type: inline-size;
		isolation: isolate;
		margin-top: 8px;
		border: 1px solid var(--line);
		border-radius: var(--radius-block);
		overflow: clip;
	}
	.panel {
		min-width: 0;
		padding: 0 20px 12px;
	}
	/* Every control is a line of the same height: its name, and its value at the right */
	.panel > :global(.t-line) {
		box-sizing: border-box;
		min-height: 56px;
		padding: 6px 0;
		font-size: 15px;
		line-height: 22px;
	}
	.panel > :global(.t-line + .t-line) {
		border-top: 1px solid var(--line);
	}
	.panel :global(small) {
		font-size: 13px;
		line-height: 18px;
		/* What a control says besides its prop goes in a line of its own */
		white-space: pre-line;
	}
	/* The room of its two lines, so nothing under it moves when it says something shorter */
	.panel > :global(.t-line:has([data-says]) small) {
		min-height: 54px;
	}
	/* A form with its own width, in the middle of its box: only here, so the code that is copied says nothing of it */
	.top :global([data-stage] [aria-busy] > .t-skel) {
		margin-inline: auto;
	}
	/* Next to the example where the box has room for both, whatever the window measures */
	@container (min-width: 600px) {
		.top.beside {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 320px;
		}
		.top.beside > :global([data-stage]) {
			margin-right: 0;
		}
		.panel {
			padding: 12px 20px;
		}
	}
	@media (max-width: 719px) {
		.panel {
			padding: 0 16px 8px;
		}
	}
</style>
