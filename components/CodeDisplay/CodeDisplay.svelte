<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	import { setContext } from 'svelte';
	import { copyText } from '../shared/clipboard';
	import { drawQr } from '../shared/qr';
	import StampCard from '../StampCard/StampCard.svelte';

	interface Props {
		value: string;
		/** What the QR carries when it is not the code shown, like the code with the business it belongs to. Without it, the QR carries `value`. */
		qrValue?: string;
		/** The caption under the code, like "Your code". */
		label: string;
		qrLabel: string;
		/** The error correction the product prints its QR at, so the QR on screen is the same one printed. `H` reads even scratched or folded. */
		qrCorrection?: 'L' | 'M' | 'Q' | 'H';
		copyLabel: string;
		compact?: boolean;
		/** A code that is downloaded or printed and has no short code to dictate: only the QR, and `label` says where it leads. */
		qrOnly?: boolean;
		/** A title makes it a reward card: one box with the title, the progress line, the stamps, the QR and the code. */
		title?: string;
		/** The progress line under the title, like "4 of 10 · 6 to go". */
		progress?: string;
		/** The card is on hold: the progress line says so in the text color. */
		paused?: boolean;
		/** `total` includes the last stamp, which is the gift. `label` is what screen readers hear for the whole group. */
		stamps?: { total: number; earned: number; label: string };
		/** On a reward card, the logo of the business over the title in a circle it fills. `alt` names the business for a screen reader. */
		logo?: { src: string; alt: string };
		/** Runs after the code is copied: the product shows its toast. */
		oncopy?: (value: string) => void;
		oncopyerror?: (value: string) => void;
		/** The compact code leads to the full screen. */
		onopen?: () => void;
	}

	let { value, qrValue, label, qrLabel, qrCorrection = 'M', copyLabel, compact = false, qrOnly = false, title, progress, paused = false, stamps, logo, oncopy, oncopyerror, onopen }: Props = $props();

	deprecated({ component: 'CodeDisplay', name: 'CodeDisplay', replacement: ['QrCode', 'CopyButton'], removedIn: '0.16.0' });
	// The box of the reward card is a StampCard: it stays quiet there, as the product does not use it
	setContext('telar:in-code-display', true);

	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';

	const qr = $derived(drawQr(qrValue ?? value, qrCorrection));

	const spoken = $derived([...value].join(' '));

	async function copy(e: MouseEvent & { currentTarget: HTMLButtonElement }) {
		e.stopPropagation();
		const done = await copyText(value, e.currentTarget.parentElement ?? document.body);
		(done ? oncopy : oncopyerror)?.(value);
	}

	function openFromKey(e: KeyboardEvent) {
		if (e.key !== 'Enter' && e.key !== ' ') return;
		e.preventDefault();
		onopen?.();
	}
</script>

{#snippet tile()}
	<div class="t-qrtile">
		<svg class="t-qr" viewBox="0 0 {qr.side} {qr.side}" shape-rendering="crispEdges" role="img" aria-label={qrLabel}>
			<g style="fill:var(--tinta)"><path d={qr.d} /></g>
		</svg>
	</div>
{/snippet}

{#snippet copyButton()}
	<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={copyLabel} onclick={copy}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={COPY} /></svg>
	</button>
{/snippet}

{#if title !== undefined}
	<StampCard {title} {progress} {paused} {stamps} {logo}>
		{@render tile()}
		<div class="t-code-v">
			<span class="val" aria-label={spoken}>{value}</span>
			{@render copyButton()}
		</div>
		<span class="t-code-l">{label}</span>
	</StampCard>
{:else if qrOnly}
	<div class="t-code t-code--qr">
		{@render tile()}
		<span class="t-code-l">{label}</span>
	</div>
{:else if compact}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="t-code t-code--compact" onclick={() => onopen?.()}>
		{@render tile()}
		<div class="t-code-t" role="button" tabindex="0" onkeydown={openFromKey}>
			<span class="val" aria-label={spoken}>{value}</span>
			<span class="t-code-l">{label}</span>
		</div>
		{@render copyButton()}
	</div>
{:else}
	<div class="t-code">
		{@render tile()}
		<div class="t-code-v">
			<span class="val" aria-label={spoken}>{value}</span>
			{@render copyButton()}
		</div>
		<span class="t-code-l">{label}</span>
	</div>
{/if}
