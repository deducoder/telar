<script lang="ts">
	import '../shared/hold.js';

	interface Props {
		/** The image the person chose. */
		file: File;
		/** What a screen reader says of the frame, like "Move the photo". */
		label: string;
		zoomInLabel: string;
		zoomOutLabel: string;
		/** True once the image is drawn and can be framed: before that there is nothing to confirm. */
		ready?: boolean;
		/** The browser cannot draw this file as an image: there is nothing to frame. */
		onerror?: () => void;
	}

	let { file, label, zoomInLabel, zoomOutLabel, ready = $bindable(false), onerror }: Props = $props();

	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const REMOVE = 'M200-440v-80h560v80H200Z';
	/** The image goes from filling the circle to four times that. */
	const MAX = 4;
	/** Each tap on a button. */
	const STEP = 1.5;
	/** Each press of an arrow, in px. */
	const NUDGE = 16;
	/** The longest side of the file it gives, in px. */
	const LIMIT = 1024;

	let view = $state<HTMLElement>();
	let img = $state<HTMLImageElement>();
	/** The diameter of the circle, in px of the page. */
	let circle = $state(0);
	let natural = $state({ width: 0, height: 0 });
	let zoom = $state(1);
	let at = $state({ x: 0, y: 0 });
	/** A button changes the size with a transition; a finger does not. */
	let eased = $state(false);

	/** The address of the image, made in the browser only: the server draws the frame empty. */
	let src = $state<string>();
	$effect(() => {
		const url = URL.createObjectURL(file);
		src = url;
		return () => URL.revokeObjectURL(url);
	});

	// A new image starts centered and filling the circle
	$effect(() => {
		void file;
		natural = { width: 0, height: 0 };
		zoom = 1;
		at = { x: 0, y: 0 };
		ready = false;
	});

	$effect(() => {
		if (!view) return;
		const ring = view.querySelector<HTMLElement>('.t-crop-ring')!;
		// When the frame changes size the image keeps its place in it: what was in the middle of the circle stays there
		const measure = () => {
			const next = ring.offsetWidth;
			if (circle && next && next !== circle) at = { x: (at.x * next) / circle, y: (at.y * next) / circle };
			circle = next;
		};
		measure();
		const watch = new ResizeObserver(measure);
		watch.observe(ring);
		return () => watch.disconnect();
	});

	/** The scale at which the short side of the image is the diameter of the circle. */
	const fill = $derived(natural.width && circle ? circle / Math.min(natural.width, natural.height) : 0);

	/** The place closest to the one asked that leaves no gap inside the circle, at that size. */
	function inside(x: number, y: number, size: number) {
		const reach = (side: number) => Math.max(0, (side * fill * size - circle) / 2);
		const [rx, ry] = [reach(natural.width), reach(natural.height)];
		return { x: Math.min(rx, Math.max(-rx, x)), y: Math.min(ry, Math.max(-ry, y)) };
	}

	function move(x: number, y: number) {
		at = inside(x, y, zoom);
	}

	/** Changes the size around the center of the circle: what is in the middle stays there. */
	function size(next: number) {
		const to = Math.min(MAX, Math.max(1, next));
		at = inside((at.x * to) / zoom, (at.y * to) / zoom, to);
		zoom = to;
	}

	function step(factor: number) {
		eased = true;
		size(zoom * factor);
	}

	function loaded() {
		if (!img) return;
		natural = { width: img.naturalWidth, height: img.naturalHeight };
		ready = natural.width > 0 && natural.height > 0;
		// An image with no size of its own, as an SVG that gives none, cannot be framed either
		if (!ready) onerror?.();
	}

	const fingers = new Map<number, { x: number; y: number }>();
	/** The distance between two fingers and the size the image had when they met. */
	let pinch: { gap: number; zoom: number } | undefined;

	const gap = () => {
		const [a, b] = [...fingers.values()];
		return Math.hypot(a.x - b.x, a.y - b.y);
	};

	function down(e: PointerEvent) {
		if (!ready || (e.pointerType === 'mouse' && e.button !== 0)) return;
		eased = false;
		fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
		view?.setPointerCapture(e.pointerId);
		pinch = fingers.size === 2 ? { gap: gap(), zoom } : undefined;
	}

	function drag(e: PointerEvent) {
		const last = fingers.get(e.pointerId);
		if (!last) return;
		fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
		if (fingers.size === 1) move(at.x + e.clientX - last.x, at.y + e.clientY - last.y);
		else if (pinch && pinch.gap > 0) size((pinch.zoom * gap()) / pinch.gap);
	}

	function up(e: PointerEvent) {
		fingers.delete(e.pointerId);
		pinch = undefined;
	}

	const ARROWS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

	function key(e: KeyboardEvent) {
		const way = ARROWS[e.key];
		if (!way || !ready) return;
		e.preventDefault();
		eased = false;
		// The arrow says where the frame goes over the photo, so the photo goes the other way
		move(at.x - way[0] * NUDGE, at.y - way[1] * NUDGE);
	}

	/** What is inside the circle, as a square file: a PNG when any of it is transparent, so it stays so, and a JPEG otherwise, which weighs much less. */
	export function crop(): Promise<File> {
		return new Promise((resolve, reject) => {
			if (!img || !ready) return reject(new Error('CropFrame: the image is not ready'));
			const scale = fill * zoom;
			const side = circle / scale;
			const out = Math.max(1, Math.min(LIMIT, Math.round(side)));
			const canvas = document.createElement('canvas');
			canvas.width = canvas.height = out;
			const left = natural.width / 2 - at.x / scale - side / 2;
			const top = natural.height / 2 - at.y / scale - side / 2;
			// The whole image is drawn moved and sized, with no source rectangle: WebKit ignores one on an SVG image
			const k = out / side;
			const pen = canvas.getContext('2d')!;
			pen.drawImage(img, -left * k, -top * k, natural.width * k, natural.height * k);
			let jpeg: boolean;
			try {
				const pixels = pen.getImageData(0, 0, out, out).data;
				jpeg = true;
				for (let i = 3; i < pixels.length; i += 4) {
					if (pixels[i] < 255) {
						jpeg = false;
						break;
					}
				}
			} catch (error) {
				// A canvas the browser does not let read, as with some SVG in Safari: nothing can be given
				return reject(error);
			}
			try {
				canvas.toBlob(
					(blob) => {
						if (!blob) return reject(new Error('CropFrame: the image could not be drawn'));
						const name = file.name.replace(/\.[^.]*$/, '') || 'image';
						resolve(new File([blob], `${name}.${jpeg ? 'jpg' : 'png'}`, { type: blob.type }));
					},
					jpeg ? 'image/jpeg' : 'image/png',
					0.92
				);
			} catch (error) {
				reject(error);
			}
		});
	}
</script>

<div class="t-crop">
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="t-crop-view"
		bind:this={view}
		role="group"
		aria-label={label}
		tabindex="0"
		onpointerdown={down}
		onpointermove={drag}
		onpointerup={up}
		onpointercancel={up}
		onkeydown={key}
	>
		<img
			class={['t-crop-img', eased && 'is-eased']}
			bind:this={img}
			{src}
			alt=""
			draggable="false"
			onload={loaded}
			onerror={() => onerror?.()}
			style:width={fill ? `${natural.width * fill}px` : undefined}
			style:transform="translate(-50%,-50%) translate({at.x}px,{at.y}px) scale({zoom})"
		/>
		<span class="t-crop-ring" aria-hidden="true"></span>
	</div>
	<div class="t-crop-zoom">
		<button type="button" class="t-iconbtn" aria-label={zoomOutLabel} disabled={!ready || zoom <= 1} onclick={() => step(1 / STEP)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={REMOVE} /></svg>
		</button>
		<button type="button" class="t-iconbtn" aria-label={zoomInLabel} disabled={!ready || zoom >= MAX} onclick={() => step(STEP)}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg>
		</button>
	</div>
</div>
