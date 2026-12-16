<script lang="ts">
	import CropFrame from '../../../../components/CropFrame/CropFrame.svelte';

	// `shape` is the image: wide (400 × 200), tall (200 × 400) or square (200 × 200), in four quadrants of color; `clear` leaves the first quadrant transparent
	let { theme = 'light', shape = 'wide', type = 'image/svg+xml', clear = '' }: { theme?: string; shape?: string; type?: string; clear?: string } = $props();
	const [w, h] = shape === 'tall' ? [200, 400] : shape === 'square' ? [200, 200] : [400, 200];
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${clear ? '' : `<rect width="${w / 2}" height="${h / 2}" fill="#ff0000"/>`}<rect x="${w / 2}" width="${w / 2}" height="${h / 2}" fill="#00ff00"/><rect y="${h / 2}" width="${w / 2}" height="${h / 2}" fill="#0000ff"/><rect x="${w / 2}" y="${h / 2}" width="${w / 2}" height="${h / 2}" fill="#ffff00"/></svg>`;
	let file = $state<File>();
	// A JPEG is drawn here from the same quadrants, as a photo of a camera would come
	$effect(() => {
		if (type !== 'image/jpeg') {
			file = new File([svg], 'foto.svg', { type });
			return;
		}
		const canvas = document.createElement('canvas');
		canvas.width = w;
		canvas.height = h;
		const pen = canvas.getContext('2d')!;
		for (const [x, y, color] of [[0, 0, '#ff0000'], [w / 2, 0, '#00ff00'], [0, h / 2, '#0000ff'], [w / 2, h / 2, '#ffff00']] as const) {
			pen.fillStyle = color;
			pen.fillRect(x, y, w / 2, h / 2);
		}
		canvas.toBlob((blob) => (file = new File([blob!], 'foto.jpeg', { type })), type, 1);
	});
	let frame = $state<{ crop: (maxBytes?: number) => Promise<File> }>();
	let ready = $state(false);

	/** The file the frame gives, read back: its size, its type and the color at the middle of each quarter. */
	async function read(maxBytes?: number) {
		const out = await frame!.crop(maxBytes);
		const bitmap = await createImageBitmap(out);
		const canvas = document.createElement('canvas');
		canvas.width = bitmap.width;
		canvas.height = bitmap.height;
		const pen = canvas.getContext('2d')!;
		pen.drawImage(bitmap, 0, 0);
		const color = (x: number, y: number) => {
			const data = [...pen.getImageData(Math.round(bitmap.width * x), Math.round(bitmap.height * y), 1, 1).data];
			return data[3] === 0 ? 'clear' : data.slice(0, 3).join(',');
		};
		return { name: out.name, type: out.type, bytes: out.size, width: bitmap.width, height: bitmap.height, colors: [color(0.25, 0.25), color(0.75, 0.25), color(0.25, 0.75), color(0.75, 0.75)] };
	}
	$effect(() => {
		(window as unknown as { read: typeof read }).read = read;
	});
</script>

<div class="telar" data-theme={theme} data-ready={ready ? '1' : '0'} id="stage" style="background:var(--surface);color:var(--text);width:360px;padding:16px;box-sizing:border-box">
	{#if file}<CropFrame bind:this={frame} bind:ready {file} label="Mueve la foto" zoomInLabel="Acercar" zoomOutLabel="Alejar" />{/if}
</div>
