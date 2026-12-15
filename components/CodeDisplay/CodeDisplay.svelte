<script lang="ts">
	import '../shared/hold.js';
	import qrcode from 'qrcode-generator';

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
		/** Runs after the code is copied: the product shows its toast. */
		oncopy?: (value: string) => void;
		oncopyerror?: (value: string) => void;
		/** The compact code leads to the full screen. */
		onopen?: () => void;
	}

	let { value, qrValue, label, qrLabel, qrCorrection = 'M', copyLabel, compact = false, qrOnly = false, title, progress, paused = false, stamps, oncopy, oncopyerror, onopen }: Props = $props();

	const CHECK = 'M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z';
	const GIFT = 'M160-280v80h640v-80H160Zm0-440h88q-5-9-6.5-19t-1.5-21q0-50 35-85t85-35q30 0 55.5 15.5T460-826l20 26 20-26q18-24 44-39t56-15q50 0 85 35t35 85q0 11-1.5 21t-6.5 19h88q33 0 56.5 23.5T880-640v440q0 33-23.5 56.5T800-120H160q-33 0-56.5-23.5T80-200v-440q0-33 23.5-56.5T160-720Zm0 320h640v-240H596l84 114-64 46-136-184-136 184-64-46 82-114H160v240Zm200-320q17 0 28.5-11.5T400-760q0-17-11.5-28.5T360-800q-17 0-28.5 11.5T320-760q0 17 11.5 28.5T360-720Zm240 0q17 0 28.5-11.5T640-760q0-17-11.5-28.5T600-800q-17 0-28.5 11.5T560-760q0 17 11.5 28.5T600-720Z';
	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';

	const qr = $derived.by(() => {
		const code = qrcode(0, qrCorrection);
		code.addData(qrValue ?? value);
		code.make();
		const size = code.getModuleCount();
		let d = '';
		for (let y = 0; y < size; y++) {
			for (let x = 0; x < size; x++) if (code.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
		}
		return { size, d };
	});

	const spoken = $derived([...value].join(' '));

	async function copy(e: Event) {
		e.stopPropagation();
		try {
			await navigator.clipboard.writeText(value);
		} catch {
			oncopyerror?.(value);
			return;
		}
		oncopy?.(value);
	}

	function openFromKey(e: KeyboardEvent) {
		if (e.key !== 'Enter' && e.key !== ' ') return;
		e.preventDefault();
		onopen?.();
	}
</script>

{#snippet tile()}
	<div class="t-qrtile">
		<svg class="t-qr" viewBox="0 0 {qr.size} {qr.size}" shape-rendering="crispEdges" role="img" aria-label={qrLabel}>
			<g style="fill:var(--tinta)"><path d={qr.d} /></g>
		</svg>
	</div>
{/snippet}

{#snippet copyButton()}
	<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label={copyLabel} onclick={copy}>
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={COPY} /></svg>
	</button>
{/snippet}

{#snippet icon(path: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>
{/snippet}

{#if title !== undefined}
	<div class={paused ? 't-code t-code--card is-paused' : 't-code t-code--card'}>
		<div class="t-code-head">
			<h3>{title}</h3>
			{#if progress}<p>{progress}</p>{/if}
		</div>
		{#if stamps}
			<div class="t-stamps" role="img" aria-label={stamps.label}>
				{#each Array.from({ length: stamps.total }, (_, i) => i) as i (i)}
					{@const gift = i === stamps.total - 1}
					<span class={['t-stamp', gift && 't-stamp--gift', i < stamps.earned && 'is-on']}>
						{#if gift}{@render icon(GIFT)}{:else if i < stamps.earned}{@render icon(CHECK)}{:else}{i + 1}{/if}
					</span>
				{/each}
			</div>
		{/if}
		{@render tile()}
		<div class="t-code-v">
			<span class="val" aria-label={spoken}>{value}</span>
			{@render copyButton()}
		</div>
		<span class="t-code-l">{label}</span>
	</div>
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
