<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	import { untrack, type Snippet } from 'svelte';
	import Layer from '../Layer/Layer.svelte';
	import { createDetector, type Detector } from './scanner-detect';

	interface Props {
		closeLabel: string;
		/** Where the close button goes without script: it is then a link. */
		closeHref?: string;
		torchLabel: string;
		/** The line over the viewfinder, like "Point at the QR code". */
		hint: string;
		/** The action that is always there, like "Type the code". */
		typeLabel: string;
		/** The dialog's accessible name. */
		label?: string;
		deniedTitle: string;
		deniedText: string;
		/** True while the product shows its result sheet: nothing is read and the camera dims. */
		paused?: boolean;
		/** Reads a frame. The default uses `BarcodeDetector` and falls back to a library without it. */
		detector?: Detector;
		onscan?: (value: string) => void;
		ontype?: () => void;
		onclose?: () => void;
		/** The product's result sheet and toast, drawn over the camera. */
		children?: Snippet;
		/** The product's choice for the menu of the close link when it is held: `menu` or `none`. Without it, telar.css decides. */
		closeHold?: 'menu' | 'none';
	}

	let {
		closeLabel,
		closeHref,
		torchLabel,
		hint,
		typeLabel,
		label = 'Escanear código',
		deniedTitle,
		deniedText,
		paused = false,
		detector,
		onscan,
		ontype,
		onclose,
		children,
		closeHold
	}: Props = $props();

	deprecated({ component: 'Scanner', name: 'Scanner', removedIn: '0.16.0' });

	const ICON = {
		close: 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z',
		torch: 'M400-80v-320H280l280-480v320h120L400-80Z',
		keyboard: 'M160-200q-33 0-56.5-23.5T80-280v-400q0-33 23.5-56.5T160-760h640q33 0 56.5 23.5T880-680v400q0 33-23.5 56.5T800-200H160Zm0-80h640v-400H160v400Zm160-40h320v-80H320v80ZM200-440h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80ZM200-560h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80Zm120 0h80v-80h-80v80ZM160-280v-400 400Z',
		qr: 'M120-520v-320h320v320H120Zm80-80h160v-160H200v160Zm-80 480v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Zm160 480v-80h80v80h-80ZM520-360v-80h80v80h-80Zm80 80v-80h80v80h-80Zm-80 80v-80h80v80h-80Zm80 80v-80h80v80h-80Zm80-80v-80h80v80h-80Zm0-160v-80h80v80h-80Zm80 80v-80h80v80h-80Z',
		frame: 'M2 22V12A10 10 0 0 1 12 2h10M78 2h10a10 10 0 0 1 10 10v10M98 78v10a10 10 0 0 1-10 10H78M22 98H12A10 10 0 0 1 2 88V78'
	} as const;

	const REREAD_MS = 2000;
	const SWIPE_PX = 120;

	let status = $state<'asking' | 'ready' | 'denied'>('asking');
	let torchAvailable = $state(false);
	let torchOn = $state(false);
	let video = $state<HTMLVideoElement>();
	let stream: MediaStream | undefined;
	let track: MediaStreamTrack | undefined;
	// The image is shown in a box of the camera's shape that covers the scanner, once it has a frame. Safari on an iPhone draws the video in a layer
	// of its own that shows its first frames unrotated and keeps for a moment the box it was born with: the video starts as a point, and once its
	// frames tell the shape of the camera it leaves the page for a moment (`rebuilding`), so its layer is born again in the final box with turned frames
	let live = $state(false);
	let ratio = $state<number>();
	let rebuilding = $state(false);

	function stop() {
		stream?.getTracks().forEach((t) => t.stop());
		stream = undefined;
		track = undefined;
	}

	$effect(() => {
		let gone = false;
		const devices = navigator.mediaDevices;
		if (!devices?.getUserMedia) {
			status = 'denied';
			return;
		}
		devices
			.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
			.then((s) => {
				if (gone) return s.getTracks().forEach((t) => t.stop());
				stream = s;
				track = s.getVideoTracks()[0];
				torchAvailable = !!(track?.getCapabilities?.() as { torch?: boolean } | undefined)?.torch;
				status = 'ready';
			})
			.catch(() => {
				if (!gone) status = 'denied';
			});
		return () => {
			gone = true;
			stop();
		};
	});


	$effect(() => {
		if (status === 'ready' && video && stream) {
			const shown = video;
			let gone = false;
			// Shown once the video knows the size of the camera and has a frame of it, painted in the box of its shape before it is seen
			const frames = (count: number, then: () => void) => (count ? requestAnimationFrame(() => !gone && frames(count - 1, then)) : then());
			const check = () => {
				if (gone || live || rebuilding || shown.videoWidth === 0 || shown.videoHeight === 0 || shown.readyState < 2) return;
				ratio = shown.videoWidth / shown.videoHeight;
				rebuilding = true;
				// Out of the page for two frames, back in its box, and seen once it has drawn there
				frames(2, () => {
					rebuilding = false;
					frames(2, () => (live = true));
				});
			};
			const events = ['loadedmetadata', 'loadeddata', 'resize', 'playing'];
			events.forEach((name) => shown.addEventListener(name, check));
			// The same stream again loads nothing new: what the video already knows is read now, outside what the effect follows
			if (shown.srcObject !== stream) shown.srcObject = stream;
			shown.play?.().catch(() => {});
			untrack(check);
			return () => {
				gone = true;
				events.forEach((name) => shown.removeEventListener(name, check));
			};
		}
	});

	$effect(() => {
		if (status !== 'ready') return;
		let gone = false;
		let busy = false;
		let last = '';
		let lastAt = 0;
		let timer: ReturnType<typeof setInterval> | undefined;
		Promise.resolve(detector ?? createDetector()).then((d) => {
			if (gone) return;
			timer = setInterval(async () => {
				if (busy || paused || !video || video.readyState < 2) return;
				busy = true;
				try {
					const value = await d.detect(video);
					const now = Date.now();
					if (value && !paused && !(value === last && now - lastAt < REREAD_MS)) {
						last = value;
						lastAt = now;
						onscan?.(value);
					}
				} catch {
					/* a frame that cannot be read is skipped */
				} finally {
					busy = false;
				}
			}, d.interval);
		});
		return () => {
			gone = true;
			clearInterval(timer);
		};
	});

	async function toggleTorch() {
		const next = !torchOn;
		try {
			await track?.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
			torchOn = next;
		} catch {
			torchAvailable = false;
		}
	}

	$effect(() => {
		if (status !== 'ready') return;
		let startY: number | undefined;
		const inSheet = (e: Event) => (e.target as Element | null)?.closest?.('.t-sheet');
		const down = (e: Event) => (startY = inSheet(e) ? undefined : (e as PointerEvent).clientY);
		const up = (e: Event) => {
			if (startY !== undefined && (e as PointerEvent).clientY - startY >= SWIPE_PX) onclose?.();
			startY = undefined;
		};
		document.addEventListener('pointerdown', down);
		document.addEventListener('pointerup', up);
		return () => {
			document.removeEventListener('pointerdown', down);
			document.removeEventListener('pointerup', up);
		};
	});
</script>

{#snippet closer(cls: string)}
	{#if closeHref}
		<a class={cls} href={closeHref} data-hold={closeHold} aria-label={closeLabel} onclick={() => onclose?.()}>{@render glyph(ICON.close)}</a>
	{:else}
		<button type="button" class={cls} aria-label={closeLabel} onclick={() => onclose?.()}>{@render glyph(ICON.close)}</button>
	{/if}
{/snippet}

{#snippet glyph(d: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path {d} /></svg>
{/snippet}

{#if status === 'denied'}
	<Layer
		open
		{label}
		{onclose}
		class="t-scanner-denied"
		style="position:fixed;inset:0;background:var(--surface);color:var(--text)"
	>
		<div style="position:absolute;left:16px;top:16px">
			{@render closer('t-iconbtn')}
		</div>
		<div class="t-empty" style="position:absolute;left:0;right:0;top:50%;transform:translateY(-55%)">
			{@render glyph(ICON.qr)}
			<h4>{deniedTitle}</h4>
			<p>{deniedText}</p>
			<button type="button" class="t-btn t-btn--primary" data-initial onclick={() => ontype?.()}>
				{@render glyph(ICON.keyboard)}{typeLabel}
			</button>
		</div>
		{@render children?.()}
	</Layer>
{:else}
	<Layer open {label} {onclose} class="t-scanner{paused ? ' is-dim' : ''}{rebuilding ? ' is-rebuilding' : ''}{live ? ' is-live' : ''}" style="position:fixed;inset:0;touch-action:none{ratio ? `;--t-cam:${ratio}` : ''}">
		<div class="cam"><video bind:this={video} playsinline muted></video></div>
		<div class="t-scanner-top">
			{@render closer('t-iconbtn t-iconbtn--float')}
			{#if torchAvailable}
				<button
					type="button"
					class="t-iconbtn t-iconbtn--float"
					aria-label={torchLabel}
					aria-pressed={torchOn}
					onclick={toggleTorch}
				>
					{@render glyph(ICON.torch)}
				</button>
			{/if}
		</div>
		<div class="t-scanner-mid">
			<svg class="t-scanner-vf" viewBox="0 0 100 100" aria-hidden="true"><path d={ICON.frame} /></svg>
			<span class="t-scanner-hint">{hint}</span>
		</div>
		<div class="t-scanner-bot">
			<button type="button" class="t-btn t-btn--float" onclick={() => ontype?.()}>
				{@render glyph(ICON.keyboard)}{typeLabel}
			</button>
		</div>
		{@render children?.()}
	</Layer>
{/if}
