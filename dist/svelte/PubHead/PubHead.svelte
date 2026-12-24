<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	interface Props {
		/** The name of the language button. */
		langLabel: string;
		/** The name of the history button. */
		historyLabel: string;
		/** The language button is a link when it has an address, so it works without script. */
		langHref?: string;
		onlang?: () => void;
		/** The history button shows only when there is history: an address or a handler. */
		historyHref?: string;
		onhistory?: () => void;
		/** Path data of a 960-unit icon; the globe if not given. */
		langIcon?: string;
		/** Path data of a 960-unit icon; the clock with an arrow if not given. */
		historyIcon?: string;
		/** The product's choice for the menu of the language link when it is held: `menu` or `none`. Without it, telar.css decides. */
		langHold?: 'menu' | 'none';
		/** The product's choice for the menu of the history link when it is held: `menu` or `none`. Without it, telar.css decides. */
		historyHold?: 'menu' | 'none';
	}

	const LANGUAGE =
		'M325-111.5q-73-31.5-127.5-86t-86-127.5Q80-398 80-480.5t31.5-155q31.5-72.5 86-127t127.5-86Q398-880 480.5-880t155 31.5q72.5 31.5 127 86t86 127Q880-563 880-480.5T848.5-325q-31.5 73-86 127.5t-127 86Q563-80 480.5-80T325-111.5ZM480-162q26-36 45-75t31-83H404q12 44 31 83t45 75Zm-104-16q-18-33-31.5-68.5T322-320H204q29 50 72.5 87t99.5 55Zm208 0q56-18 99.5-55t72.5-87H638q-9 38-22.5 73.5T584-178ZM170-400h136q-3-20-4.5-39.5T300-480q0-21 1.5-40.5T306-560H170q-5 20-7.5 39.5T160-480q0 21 2.5 40.5T170-400Zm216 0h188q3-20 4.5-39.5T580-480q0-21-1.5-40.5T574-560H386q-3 20-4.5 39.5T380-480q0 21 1.5 40.5T386-400Zm268 0h136q5-20 7.5-39.5T800-480q0-21-2.5-40.5T790-560H654q3 20 4.5 39.5T660-480q0 21-1.5 40.5T654-400Zm-16-240h118q-29-50-72.5-87T584-782q18 33 31.5 68.5T638-640Zm-234 0h152q-12-44-31-83t-45-75q-26 36-45 75t-31 83Zm-200 0h118q9-38 22.5-73.5T376-782q-56 18-99.5 55T204-640Z';
	const HISTORY =
		'M480-120q-138 0-240.5-91.5T122-440h82q14 104 92.5 172T480-200q117 0 198.5-81.5T760-480q0-117-81.5-198.5T480-760q-69 0-129 32t-101 88h110v80H120v-240h80v94q51-64 124.5-99T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480q0 75-28.5 140.5t-77 114q-48.5 48.5-114 77T480-120Zm112-192L440-464v-216h80v184l128 128-56 56Z';

	let { langLabel, historyLabel, langHref, onlang, historyHref, onhistory, langIcon = LANGUAGE, historyIcon = HISTORY, langHold, historyHold }: Props = $props();

	deprecated({ component: 'PubHead', name: 'PubHead', removedIn: '0.16.0' });
	const hasHistory = $derived(!!historyHref || !!onhistory);
</script>

{#snippet glyph(d: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>
{/snippet}

<div class="t-pubhead">
	{#if langHref}
		<a class="t-iconbtn" href={langHref} data-hold={langHold} aria-label={langLabel} onclick={() => onlang?.()}>{@render glyph(langIcon)}</a>
	{:else}
		<button type="button" class="t-iconbtn" aria-label={langLabel} onclick={() => onlang?.()}>{@render glyph(langIcon)}</button>
	{/if}
	{#if hasHistory}
		{#if historyHref}
			<a class="t-iconbtn" href={historyHref} data-hold={historyHold} aria-label={historyLabel} onclick={() => onhistory?.()}>{@render glyph(historyIcon)}</a>
		{:else}
			<button type="button" class="t-iconbtn" aria-label={historyLabel} onclick={() => onhistory?.()}>{@render glyph(historyIcon)}</button>
		{/if}
	{/if}
</div>
