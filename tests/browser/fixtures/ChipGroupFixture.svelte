<script lang="ts">
	import { untrack } from 'svelte';
	import Button from '../../../components/Button/Button.svelte';
	import Chip from '../../../components/Chip/Chip.svelte';
	import ChipGroup from '../../../components/ChipGroup/ChipGroup.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';

	interface Props {
		theme?: string;
		/** What each chip says, with commas. */
		list?: string;
		/** `remove` ones that are removed, `filter` ones that filter. */
		kind?: 'remove' | 'filter';
		/** `take` removes at once, `keep` never does, `busy` turns it off and waits, `ask` asks first in a dialog, and `late` removes it with the dialog still open. */
		mode?: 'take' | 'keep' | 'busy' | 'ask' | 'late';
		/** What each chip is wrapped in. */
		wrap?: '' | 'span' | 'tooltip';
		/** The styles of what holds the group. */
		held?: string;
		size?: 'small' | 'default';
		scroll?: string;
		wide?: string;
		/** The one that is off. */
		off?: string;
	}
	let { theme = 'light', list = 'Diseño,Papelería,Oferta,Nuevos', kind = 'remove', mode = 'take', size = 'default', scroll = '', wide = '328', off = '', wrap = '', held = '' }: Props = $props();

	let all = $state(untrack(() => (list ? list.split(',') : [])));
	let there = $state(true);
	/** The ones that are off now. */
	let waits = $state(untrack(() => off.split(',')));
	/** Whether they are removed, when it changes with the group in the page: by another chip, or by the same one with no `onremove`. */
	let edits = $state(untrack(() => kind !== 'filter'));
	let same = $state(true);
	let moved = $state<string[]>([]);
	let asked = $state<string>();
	let told = $state<string[]>([]);
	let chosen = $state<Record<string, boolean>>({});

	function remove(one: string) {
		told.push(one);
		if (mode === 'take') all = all.filter((each) => each !== one);
		if (mode === 'busy') waits = [one];
		if (mode === 'ask' || mode === 'late') asked = one;
	}
	$effect(() => {
		Object.assign(window, { change: (next: string[]) => (all = next), show: (next: boolean) => (there = next), turnOff: (next: string[]) => (waits = next), shut: () => (asked = undefined) });
		Object.assign(window, { edit: (next: boolean, prop: boolean) => ((same = !prop), (edits = next)), move: (one: string) => ((all = all.filter((each) => each !== one)), moved.push(one)) });
	});
</script>

{#snippet chip(one: string)}
	{@const disabled = waits.includes(one)}
	{#if !same}
		<!-- A product in JavaScript can turn one into the other: its types only ask for one of the two -->
		<Chip label={one} {size} {disabled} {...{ removeLabel: `Quitar ${one}`, onremove: edits ? () => remove(one) : undefined } as { removeLabel: string; onremove: () => void }} />
	{:else if edits}
		<Chip label={one} {size} {disabled} removeLabel="Quitar {one}" onremove={() => remove(one)} />
	{:else}
		<Chip label={one} {size} {disabled} bind:pressed={() => !!chosen[one], (next) => (chosen[one] = next)} />
	{/if}
{/snippet}

<div class="telar" data-theme={theme} data-told={told.join()} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<button type="button" id="before" class="t-btn t-btn--secondary">Antes</button>
	{#if there}
		<div id="room" style="display:flow-root;width:{wide}px;margin-top:16px;{held}">
			<ChipGroup label="Etiquetas" scroll={!!scroll}>
				{#each all as one (one)}
					{#if wrap === 'span'}<span>{@render chip(one)}</span>{:else if wrap}<Tooltip text="Ayuda">{@render chip(one)}</Tooltip>{:else}{@render chip(one)}{/if}
				{/each}
			</ChipGroup>
			{#if moved.length}<ChipGroup label="Otras">{#each moved as one (one)}{@render chip(one)}{/each}</ChipGroup>{/if}
		</div>
	{/if}
	<button type="button" id="after" class="t-btn t-btn--secondary" style="margin-top:16px">Después</button>
	<Dialog bind:open={() => asked !== undefined, (next) => next || (asked = undefined)} label="Quitar etiqueta">
		<p>¿Quitar {asked}?</p>
		<Button onclick={() => ((all = all.filter((each) => each !== asked)), mode === 'late' || (asked = undefined))}>Sí, quitar</Button>
		<Button variant="text" onclick={() => (asked = undefined)}>Conservar</Button>
	</Dialog>
</div>
