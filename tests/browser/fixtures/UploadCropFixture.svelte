<script lang="ts">
	import Upload from '../../../components/Upload/Upload.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from './SheetTaskHead.svelte';

	// `form` puts it in a form of the page with a name; `plain` leaves `crop` out; `square` leaves `round` out; `photo` starts it with one;
	// `inside` draws it in an open sheet with changes not saved; `deep` draws it in a section open over a sheet, opened from a row of it (`row`) or written next to it and open with it as the page loads at its address (`load`); `max` is the most bytes it takes
	let { theme = 'light', form = '', plain = '', square = '', photo = '', inside = '', deep = '', max = '' }: { theme?: string; form?: string; plain?: string; square?: string; photo?: string; inside?: string; deep?: string; max?: string } = $props();
	let outer = $state(true);
	let step = $state(false);
	let loaded = $state(true);
	const first = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27%3E%3Crect width=%2740%27 height=%2740%27 fill=%27%23888%27/%3E%3C/svg%3E';
	let image = $state<string | undefined>(photo ? first : undefined);
	let selected = $state<string[]>([]);
	let submits = $state(0);
	/** What its field had when the product heard the photo. */
	let carried = $state('');

	function onselect(file: File) {
		selected = [...selected, `${file.name}|${file.type}`];
		image = URL.createObjectURL(file);
		carried = document.querySelector<HTMLInputElement>('input[type=file]')?.files?.[0]?.name ?? '';
	}
	const crop = plain ? undefined : { title: 'Encuadra la foto', doneLabel: 'Usar foto', closeLabel: 'Cerrar', frameLabel: 'Mueve la foto', zoomInLabel: 'Acercar', zoomOutLabel: 'Alejar' };
	const texts = { accept: 'image/*', emptyLabel: 'Subir foto', editLabel: 'Editar', editAriaLabel: 'Editar foto', chooseAnotherLabel: 'Elegir otra', removeLabel: 'Quitar', progressLabel: 'Subiendo', rejectedText: 'No se acepta', maxBytes: max ? Number(max) : undefined };
</script>

<div class="telar" data-theme={theme} id="stage" data-selected={selected.join(',')} data-submits={submits} data-carried={carried} style="background:var(--surface);color:var(--text);padding:16px;min-height:700px;box-sizing:border-box">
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
	{:else if deep === 'load'}
		<Sheet bind:open={outer} title="Ajustes" closeLabel="Cerrar"><p>Ajustes de la cuenta</p></Sheet>
		<Sheet bind:open={loaded} section title="Perfil" closeLabel="Regresar" backLabel="Regresar">
			<div id="profile"><Upload {...texts} round {crop} {image} {onselect} name="foto" /></div>
		</Sheet>
	{:else if deep}
		<Sheet bind:open={outer} title="Ajustes" closeLabel="Cerrar">
			<button type="button" class="t-row" id="open-profile" onclick={() => (step = true)}>Perfil</button>
			<Sheet bind:open={step} section title="Perfil" closeLabel="Cerrar" backLabel="Regresar">
				<div id="profile"><Upload {...texts} round {crop} {image} {onselect} name="foto" /></div>
			</Sheet>
		</Sheet>
	{:else if inside}
		<Sheet bind:open={outer} label="Editar perfil" beforeclose={() => false}>
			{#snippet header()}<SheetTaskHead title="Editar perfil" close="Cerrar" done="Guardar" form="edit" />{/snippet}
			<form id="edit" onsubmit={(event) => event.preventDefault()}><div id="profile"><Upload {...texts} round {crop} {image} {onselect} /></div></form>
		</Sheet>
	{:else}
		<Upload {...texts} round={!square} {crop} {image} {onselect} />
	{/if}
</div>
