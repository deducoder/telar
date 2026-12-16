<script lang="ts">
	import Upload from '../../../../components/Upload/Upload.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// `form` puts it in a form of the page with a name; `plain` leaves `crop` out; `square` leaves `round` out; `photo` starts it with one;
	// `inside` draws it in an open sheet with changes not saved; `max` is the most bytes it takes
	let { theme = 'light', form = '', plain = '', square = '', photo = '', inside = '', max = '' }: { theme?: string; form?: string; plain?: string; square?: string; photo?: string; inside?: string; max?: string } = $props();
	let outer = $state(true);
	const first = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27%3E%3Crect width=%2740%27 height=%2740%27 fill=%27%23888%27/%3E%3C/svg%3E';
	let image = $state<string | undefined>(photo ? first : undefined);
	let selected = $state<string[]>([]);
	let submits = $state(0);

	function onselect(file: File) {
		selected = [...selected, `${file.name}|${file.type}`];
		image = URL.createObjectURL(file);
	}
	const crop = plain ? undefined : { title: 'Encuadra la foto', doneLabel: 'Usar foto', closeLabel: 'Cerrar', frameLabel: 'Mueve la foto', zoomInLabel: 'Acercar', zoomOutLabel: 'Alejar' };
	const texts = { accept: 'image/*', emptyLabel: 'Subir foto', editLabel: 'Editar', editAriaLabel: 'Editar foto', chooseAnotherLabel: 'Elegir otra', removeLabel: 'Quitar', progressLabel: 'Subiendo', rejectedText: 'No se acepta', maxBytes: max ? Number(max) : undefined };
</script>

<div class="telar" data-theme={theme} id="stage" data-selected={selected.join(',')} data-submits={submits} style="background:var(--surface);color:var(--text);padding:16px;min-height:700px;box-sizing:border-box">
	{#if form}
		<form
			id="outer"
			onsubmit={(event) => {
				event.preventDefault();
				submits += 1;
			}}
		>
			<Upload {...texts} round={!square} {crop} {image} {onselect} name="foto" label="Foto" />
		</form>
	{:else if inside}
		<Sheet bind:open={outer} title="Editar perfil" closeLabel="Cerrar" doneLabel="Guardar" dirty discardTitle="¿Descartar?" discardLabel="Descartar" keepLabel="Seguir" onsubmit={() => {}}>
			<div id="profile"><Upload {...texts} round {crop} {image} {onselect} /></div>
		</Sheet>
	{:else}
		<Upload {...texts} round={!square} {crop} {image} {onselect} />
	{/if}
</div>
