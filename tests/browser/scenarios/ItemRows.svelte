<script lang="ts" module>
	export const device = {
		title: 'Item rows',
		note: 'Fila, menú y hoja con check',
		steps: [
			'Toca la fila Elemento dos: se abre de inmediato la hoja para editarlo, con la X, el título y el check Guardar arriba, y nada fijo abajo.',
			'Toca Opciones: la sección cambia dentro de la misma hoja, con la flecha y su check Listo. Agrega otra opción con el botón al final de la lista y toca Listo.',
			'Cambia el nombre y toca la X: un diálogo pregunta antes de perderlo. Toca Seguir editando.',
			'Toca el check Guardar de la hoja: guarda todo y se cierra.',
			'Toca el menú de una fila: se abre una hoja con Duplicar, Compartir, Ocultar y, separado, Eliminar.',
			'Toca Eliminar: un diálogo pide confirmar antes de quitar la fila.'
		]
	};
</script>

<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import Button from '../../../components/Button/Button.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from '../fixtures/SheetTaskHead.svelte';

	// A list of items as a product composes it: the row edits its item, the menu of the row has the rest, and the sheet ends with the check the product puts in its head.
	let { theme = 'light' }: { theme?: string } = $props();

	let rows = $state([
		{ id: 1, name: 'Elemento uno', hidden: false },
		{ id: 2, name: 'Elemento dos', hidden: false },
		{ id: 3, name: 'Elemento tres', hidden: false }
	]);
	let next = 4;
	let editing = $state(rows[0]);
	let draft = $state('');
	let sheet = $state(false);
	let section = $state(false);
	let options = $state([
		{ id: 1, name: 'Opción uno' },
		{ id: 2, name: 'Opción dos' }
	]);
	let lastOption = 2;
	let asking = $state(false);
	let leaving = $state(false);
	let target = $state(rows[0]);
	let acting = $state(false);
	// The product chooses where the options of a row go: a menu in a wide window and a sheet of its own on a phone
	const wide = new MediaQuery('min-width: 1024px');
	let shared = $state('');

	const OPTIONS = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
	const PLUS = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const DUPLICATE = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const SHARE = 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z';
	const HIDE = 'm644-428-58-58q9-47-27-88t-93-32l-58-58q17-8 34.5-12t37.5-4q75 0 127.5 52.5T660-500q0 20-4 37.5T644-428Zm128 126-58-56q38-29 67.5-63.5T832-500q-50-101-143.5-160.5T480-720q-29 0-57 4t-55 12l-62-62q41-17 84-25.5t90-8.5q151 0 269 83.5T920-500q-23 59-60.5 109.5T772-302Zm20 246L624-222q-35 11-70.5 16.5T480-200q-151 0-269-83.5T40-500q21-53 53-98.5t73-81.5L56-792l56-56 736 736-56 56ZM222-624q-29 26-53 57t-41 67q50 101 143.5 160.5T480-280q20 0 39-2.5t39-5.5l-36-38q-11 3-21 4.5t-21 1.5q-75 0-127.5-52.5T300-500q0-11 1.5-21t4.5-21l-84-82Zm319 93Zm-151 75Z';
	const DELETE = 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z';

	const actions = [
		{ value: 'duplicate', label: 'Duplicar', icon: DUPLICATE },
		{ value: 'share', label: 'Compartir', icon: SHARE },
		{ value: 'hide', label: 'Ocultar', icon: HIDE },
		{ value: 'delete', label: 'Eliminar', icon: DELETE, danger: true, separated: true }
	];

	function edit(row: (typeof rows)[number]) {
		editing = row;
		draft = row.name;
		sheet = true;
	}

	/** Whether the sheet can close: with a name not saved, the product asks first. */
	function leave() {
		leaving = draft !== editing.name;
		return !leaving;
	}

	function save(event: SubmitEvent) {
		event.preventDefault();
		editing.name = draft;
		sheet = false;
	}

	function act(value: string) {
		acting = false;
		choose(target, value);
	}

	function choose(row: (typeof rows)[number], value: string) {
		target = row;
		if (value === 'duplicate') rows.splice(rows.indexOf(row) + 1, 0, { id: next++, name: `${row.name} (copia)`, hidden: false });
		else if (value === 'share') shared = row.name;
		else if (value === 'hide') row.hidden = !row.hidden;
		else if (value === 'delete') asking = true;
	}
</script>

{#snippet dots()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={OPTIONS} /></svg>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;display:flex;flex-direction:column;gap:8px">
	<div class="t-sechead"><h3>Elementos</h3></div>
	{#each rows as row (row.id)}
		<div class="t-row t-row--open" data-name={row.name}>
			<button type="button" class="t-row-open" onclick={() => edit(row)}>{row.name}<small>{row.hidden ? 'Oculto' : 'Detalle breve'}</small></button>
			{#if wide.current}
				<Menu items={actions} label="Opciones de {row.name}" triggerClass="t-iconbtn t-iconbtn--plain" trigger={dots} onselect={(value) => choose(row, value)} />
			{:else}
				<button type="button" class="t-iconbtn t-iconbtn--plain" aria-haspopup="dialog" aria-label="Opciones de {row.name}" onclick={() => { target = row; acting = true; }}>{@render dots()}</button>
			{/if}
		</div>
	{/each}
	{#if shared}<p class="t-help" id="shared">Se compartió {shared}.</p>{/if}

	<Sheet bind:open={acting} title={target.name} closeLabel="Cerrar">
		<div class="t-stack">
			{#each actions.slice(0, -1) as action, at (action.value)}
				<div class="t-row t-row--open">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={action.icon} /></svg>
					<button type="button" class="t-row-open" data-initial={at === 0 ? '' : undefined} onclick={() => act(action.value)}>{action.label}</button>
				</div>
			{/each}
		</div>
		<Button variant="text" danger block onclick={() => act('delete')}>Eliminar</Button>
	</Sheet>
	<Sheet bind:open={sheet} label="Editar elemento" beforeclose={leave}>
		{#snippet header()}<SheetTaskHead title="Editar elemento" detail={editing.name} close="Cerrar" onclose={() => { if (leave()) sheet = false; }} done="Guardar" form="item" />{/snippet}
		<form id="item" style="display:flex;flex-direction:column;gap:16px" onsubmit={save}>
		<div class="t-field">
			<label class="t-label" for="item-name">Nombre</label>
			<input id="item-name" class="t-input" bind:value={draft} autocomplete="off" />
		</div>
		<div class="t-dl">
			<a class="t-dl-row" href="#opciones" onclick={(event) => { event.preventDefault(); section = true; }}>
				<span>Opciones</span><span class="v">{options.length}</span>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg>
			</a>
		</div>
		</form>
	</Sheet>
	<Sheet bind:open={section} section label="Opciones">
		{#snippet header()}<SheetTaskHead title="Opciones" detail={editing.name} back close="Regresar" onclose={() => (section = false)} done="Listo" form="item-options" />{/snippet}
		<form id="item-options" onsubmit={(event) => { event.preventDefault(); section = false; }}>
		<div id="options" style="display:flex;flex-direction:column;gap:8px">
			{#each options as option, at (option.id)}
				<div class="t-row">
					<span>{option.name}</span>
					<button type="button" class="t-iconbtn t-iconbtn--plain t-iconbtn--danger" aria-label="Quitar {option.name}" onclick={() => options.splice(at, 1)}>
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg>
					</button>
				</div>
			{/each}
			<button type="button" id="add-option" class="t-btn t-btn--secondary t-btn--small t-btn--block" onclick={() => options.push({ id: ++lastOption, name: `Opción ${lastOption}` })}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PLUS} /></svg>Agregar opción
			</button>
		</div>
		</form>
	</Sheet>
	<Dialog bind:open={leaving} role="alertdialog" label="¿Salir sin guardar?">
		{#snippet header()}<h2 style="text-align:center">¿Salir sin guardar?</h2>{/snippet}
		<p style="margin:0;text-align:center">Se pierde lo que escribiste.</p>
		{#snippet footer()}
			<div class="t-decide">
				<Button variant="text" data-initial onclick={() => (leaving = false)}>Seguir editando</Button>
				<Button variant="destructive" onclick={() => { leaving = false; sheet = false; }}>Salir</Button>
			</div>
		{/snippet}
	</Dialog>
	<Dialog bind:open={asking} role="alertdialog" label="¿Eliminar este elemento?">
		{#snippet header()}<h2 style="text-align:center">¿Eliminar este elemento?</h2>{/snippet}
		<p style="margin:0;text-align:center">Se quita de tu cuenta y no se puede deshacer.</p>
		{#snippet footer()}
			<div class="t-decide">
				<Button variant="text" data-initial onclick={() => (asking = false)}>Cancelar</Button>
				<Button variant="destructive" onclick={() => { rows.splice(rows.indexOf(target), 1); asking = false; }}>Eliminar</Button>
			</div>
		{/snippet}
	</Dialog>
</div>
