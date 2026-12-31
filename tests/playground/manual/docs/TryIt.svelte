<script lang="ts">
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import CodeBlock from '../../../../components/CodeBlock/CodeBlock.svelte';
	import Select from '../../../../components/Select/Select.svelte';
	import Switch from '../../../../components/Switch/Switch.svelte';
	import { fresh, hand, propsOf, settled, steady, type Props } from '../attempt';
	import { codeOf } from '../attempt-code';
	import type { LoadedAttempt } from '../documents';
	import { ownMode } from '../own-mode.svelte';
	import { useTheme } from '../../theme.svelte';
	import DrawnFrame from './DrawnFrame.svelte';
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
	// The piece is given again only the props that say something else: what a person wrote in it stays when they change another control
	let given = untrack(() => propsOf(loaded.attempt, chosen));
	let live = $state<Props>({ ...untrack(() => given) });
	// The window of a piece that is drawn open is given them whole: it changes there what is not the same
	let sent = $state.raw(untrack(() => given));
	$effect.pre(() => {
		const next = steady(given, props);
		untrack(() => hand(live, given, next));
		given = sent = next;
	});
	const form = $derived(`${turn} ${attempt.shape ? now.pick[attempt.shape] : ''}`);

	const theme = useTheme();
	const mode = ownMode();

	const narrow = new MediaQuery('max-width: 719px');
	let open = $state(untrack(() => !narrow.current));
	let source = $state<string>();
	const load = async () => (source ??= await loaded.source());
	$effect(() => {
		if (open) void load();
	});
	const file = $derived(`${piece}.svelte`);
	const write = (from: string) => codeOf(from, props, attempt.names, file, attempt.parts, attempt.types);
	const example = $derived(source === undefined ? undefined : write(source));
	const text = () => example?.svelte ?? load().then((ready) => write(ready).svelte);

	function reset() {
		// What a control added goes too: the piece is given all its props again
		for (const name of Object.keys(live)) delete live[name];
		given = {};
		chosen = fresh(attempt);
		mode.reset();
		turn++;
	}
</script>

<div class="demo" id="demo-{id}" data-demo={id} data-try>
	<div class={['top', controls && !attempt.wide && !attempt.drawn && 'beside']}>
		{#if attempt.drawn}
			<Inset theme={mode.now} drawn><DrawnFrame file={loaded.file} turn={form} mode={mode.now ?? theme.mode} title={piece} drawn={attempt.drawn} given={sent} /></Inset>
		{:else}
			<Inset theme={mode.now} wide={attempt.whole} tall={attempt.tall} screen={attempt.screen}>{#key form}<Drawn {...live} />{/key}</Inset>
		{/if}
		{#if controls}
			<div class="panel" role="group" aria-label="Opciones de {piece}">
				{#each attempt.picks as { name, prop, options, off, only }, at (name)}
					{@const why = off?.(chosen)}
					{@const there = only?.(chosen)}
					<div class="t-line pick" class:is-off={why}>
						<span>{name}<small><span id="{uid}-{at}">{why || prop}</span>{#if why}<span class="under" aria-hidden="true">{prop}</span>{/if}</small></span>
						<Select compact align="end" label={name} disabled={!!why} aria-describedby="{uid}-{at}" options={options.filter(([one]) => there?.includes(one) ?? true).map(([one]) => ({ value: one, label: one }))} bind:value={() => now.pick[name], (next) => (chosen.pick[name] = next!)} />
						<div class="room" aria-hidden="true">{#each options as [one] (one)}<span>{one}</span>{/each}</div>
					</div>
				{/each}
				{#each attempt.toggles as { name, prop, says, off } (name)}
					{@const why = off?.(chosen)}
					<div class="toggle" class:held={why} style:--room="'{prop}'">
						<Switch label={name} data-says={says && ''} detail={why || (says ? `${prop}\n${says(props)}` : prop)} disabled={!!why} bind:checked={() => now.on[name], (next) => (chosen.on[name] = next)} />
					</div>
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
	.panel :global(.t-line) {
		box-sizing: border-box;
		min-height: 56px;
		padding: 6px 0;
		font-size: 15px;
		line-height: 22px;
	}
	.panel > :global(:not(:first-child).t-line),
	.panel > .toggle:not(:first-child) > :global(.t-line) {
		border-top: 1px solid var(--line);
	}
	/* The value keeps the room of its longest option, so the line is as tall with any of them */
	.pick {
		display: grid;
		grid-template-columns: minmax(40%, 1fr) minmax(0, max-content);
	}
	.pick > :global(.t-select--compact),
	.room {
		grid-area: 1 / 2;
		justify-self: end;
		max-width: 100%;
	}
	/* Not even while its width moves from one option to another */
	.pick > :global(.t-select--compact) {
		margin-left: -24px;
	}
	.room {
		height: 0;
		visibility: hidden;
		font: 500 15px/22px var(--font-text);
	}
	/* And the one of its prop, when it says why it does not apply */
	.pick small {
		display: grid;
	}
	.pick small > span {
		grid-area: 1 / 1;
	}
	.under {
		visibility: hidden;
	}
	/* The same for a switch, which is a piece of its own: beside its text and as wide as nothing, so only its height counts */
	.toggle {
		display: contents;
	}
	.held :global(small) {
		display: flow-root;
	}
	.held :global(small::before) {
		content: var(--room) / '';
		float: left;
		width: 100%;
		margin-right: -100%;
		visibility: hidden;
	}
	.room > span {
		display: block;
		padding: 0 38px 0 17px;
		white-space: nowrap;
	}
	@supports (-webkit-touch-callout: none) {
		.room {
			font-size: 16px;
		}
	}
	.panel :global(small) {
		font-size: 13px;
		line-height: 18px;
		/* What a control says besides its prop goes in a line of its own */
		white-space: pre-line;
	}
	/* The room of its two lines, so nothing under it moves when it says something shorter */
	.panel :global(.t-line:has([data-says]) small) {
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
