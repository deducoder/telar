<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	interface Props {
		/** Where the pill leads: the screen of the process, or the history when there are many. */
		href: string;
		/** The accessible name of the whole pill, like "View status". */
		label: string;
		/** The state in words, like "In progress". When it is ready only this text changes. */
		status: string;
		/** The code of the process. */
		code?: string;
		/** The labels of the steps, in order. */
		steps: string[];
		/** The index of the step the process is at. */
		step: number;
		/** What screen readers hear for the steps, like "Step 2 of 4: In progress". */
		stepsLabel: string;
		/** The process is ready: same color, same size, no icon. */
		ready?: boolean;
		/** Two or more processes: the count in one line and, below, how many are ready. It opens the history. */
		many?: { title: string; detail: string };
		/** Put it inside the zone of a SummaryBar (its `above` snippet) instead of in a zone of its own. */
		inline?: boolean;
		/** The product's choice for the menu of this link when it is held: `menu` or `none`. Without it, telar.css decides. */
		hold?: 'menu' | 'none';
	}

	let { href, label, status, code, steps, step, stepsLabel, ready = false, many, inline = false, hold }: Props = $props();

	deprecated({ component: 'Tracker', name: 'Tracker', replacement: 'Steps', removedIn: '0.16.0' });

	const CHEVRON = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
</script>

{#snippet pill()}
	<a class={['t-tracker', ready && 'is-ready', many && 'is-many']} {href} data-hold={hold} aria-label={label}>
		<span class="t-tracker-t">
			{#if many}
				<span class="t-tracker-r"><b>{many.title}</b></span>
				<small>{many.detail}</small>
			{:else}
				<span class="t-tracker-r"><b>{status}</b>{#if code}<span class="code">{code}</span>{/if}</span>
				<ol class="t-steps t-steps--compact" aria-label={stepsLabel}>
					{#each steps as name, i (i)}
						<li class={i < step ? 'done' : i === step ? 'now' : ''}><span>{name}</span></li>
					{/each}
				</ol>
			{/if}
		</span>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CHEVRON} /></svg>
	</a>
{/snippet}

{#if inline}
	{@render pill()}
{:else}
	<div class="t-sumbar-wrap">{@render pill()}</div>
{/if}
