<script lang="ts">
	import Autocomplete from '../../../components/Autocomplete/Autocomplete.svelte';
	import DatePicker from '../../../components/DatePicker/DatePicker.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Popover from '../../../components/Popover/Popover.svelte';
	import Select from '../../../components/Select/Select.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	// A popover next to its button. `x` and `y`: where its button is, from the left and the top of the page. `box`: on the `page`, in a
	// `sheet`, in a `dialog`, in a box of the product that scrolls (`plain`), or in one that only cuts what goes out of it (`clip`). `inside`: `text`, `long`, `switches`, `field`, `tall`, or `pieces`, which open
	// something of their own. `zones`: with a head and a foot. `keep`: the product keeps it open, or only from what `keep` names. `start`: open from the start. `icon`: its
	// button has only an icon, of 44. `wide`: how wide its button is. `loose`: the dialog it opens is written out of it.
	// `follow`: it stays open while the page scrolls. `bar`: what holds it has a bar of 56 that stays, at its `top` or at the `bottom` of the window
	let { theme = 'light', x = '400', y = '300', side = 'bottom', align = 'end', box = 'page', inside = 'switches', zones = '', keep = '', start = '', icon = '', wide = '', loose = '', after = '900', follow = '', bar = '' }: { theme?: string; x?: string; y?: string; side?: string; align?: string; box?: string; inside?: string; zones?: string; keep?: string; start?: string; icon?: string; wide?: string; loose?: string; after?: string; follow?: string; bar?: string } = $props();
	let open = $state(false);
	let other = $state(false);
	let layer = $state(true);
	let asked = $state<string[]>([]);
	let mail = $state(true);
	let sms = $state(false);
	let name = $state('Lista de enero');
	let date = $state<string | null>(null);
	let city = $state<string | null>(null);
	let pay = $state<string | null>('a');
	let chosen = $state('');
	let asking = $state(false);
	let lines = $state(1);
	let first = $state(true);
	const drawn = $derived(open);
	// svelte-ignore state_referenced_locally
	open = !!start;
	Object.assign(window, { __open: (next: boolean) => (open = next), __other: (next: boolean) => (other = next), __lines: (next: number) => (lines = next), __first: (next: boolean) => (first = next) });
</script>

{#snippet question()}
	<Dialog bind:open={asking} label="¿Quitar?">
		<p>Se quita de la lista.</p>
		{#snippet footer()}<button type="button" class="t-btn" id="answer" onclick={() => (asking = false)}>Quitar</button>{/snippet}
	</Dialog>
{/snippet}
{#snippet head()}<h3>Avisos</h3><IconButton label="Cerrar" variant="text" onclick={() => (open = false)}><span>x</span></IconButton>{/snippet}
{#snippet foot()}<div class="t-decide"><button type="button" class="t-btn t-btn--primary t-btn--small" id="save" onclick={() => (open = false)}>Listo</button></div>{/snippet}
{#snippet stays()}{#if bar}<div id="bar" style="{bar === 'top' ? 'position:sticky;top:0' : 'position:fixed;inset:auto 0 0'};z-index:3;height:56px;flex:none;background:var(--surface-raised)">Barra</div>{/if}{/snippet}
{#snippet popover()}
	<Popover
		bind:open
		label="Avisos"
		triggerClass={icon ? 't-iconbtn' : 't-btn t-btn--secondary'}
		side={side as 'bottom'}
		align={align as 'end'}
		keepOnScroll={!!follow}
		beforeclose={(by) => {
			asked.push(by);
			return keep === '1' || keep === by ? false : undefined;
		}}
		header={zones ? head : undefined}
		footer={zones ? foot : undefined}
	>
		{#snippet trigger()}{#if icon}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Z" /></svg>{:else}<span id="says" style:min-width={wide ? `${wide}px` : undefined}>Avisos</span>{/if}{/snippet}
		{#if inside === 'text'}<p>Hola</p>
		{:else if inside === 'long'}<p>El total incluye el envío. Se cobra al confirmar, y se devuelve completo si cancelas antes de que salga.</p>
		{:else if inside === 'field'}{#if first}<input class="t-input" aria-label="Nombre" id="name" bind:value={name} />{/if}
		{:else if inside === 'tall'}{#each { length: 40 } as _, at (at)}<p>Renglón {at + 1}</p>{/each}
		{:else if inside === 'lines'}{#each { length: lines } as _, at (at)}<p>Renglón {at + 1}</p>{/each}
		{:else if inside === 'pieces'}
			<div style="display:grid;gap:8px">
				<Menu label="Opciones" triggerClass="t-btn t-btn--secondary" items={[{ value: 'edit', label: 'Editar' }, { value: 'copy', label: 'Duplicar' }]} onselect={(value) => (chosen = value)}>{#snippet trigger()}Opciones{/snippet}</Menu>
				<DatePicker label="Día" bind:value={date} />
				<Select label="Pago" options={[{ value: 'a', label: 'Efectivo' }, { value: 'b', label: 'Tarjeta' }]} bind:value={pay} />
				<Autocomplete label="Ciudad" clearLabel="Quitar" emptyLabel={() => 'Nada'} countLabel={(count) => `${count}`} options={['Campeche', 'Colima'].map((label) => ({ value: label, label }))} bind:value={city} />
				<IconButton label="Descargar"><span>d</span></IconButton>
				<button type="button" class="t-btn" id="ask" onclick={() => (asking = true)}>Quitar</button>
				{#if !loose}{@render question()}{/if}
			</div>
		{:else}<Switch label="Correo" bind:checked={mail} /><Switch label="Mensaje" bind:checked={sms} />{/if}
	</Popover>
	{#if loose}{@render question()}{/if}
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;font:400 16px/24px var(--font-text)">
	{#if box === 'sheet'}
		<Sheet bind:open={layer} title="Pedido" closeLabel="Cerrar">{@render stays()}<div style="flex:none;height:60px"></div>{@render popover()}<button type="button" class="t-btn" id="beside">Al lado</button><div style="flex:none;height:{after}px"></div></Sheet>
	{:else if box === 'dialog'}
		<Dialog bind:open={layer} label="Pedido">{@render stays()}{@render popover()}<button type="button" class="t-btn" id="beside">Al lado</button>{#if bar}<div style="height:900px"></div>{/if}</Dialog>
	{:else}
		{@render stays()}
		<button type="button" id="before">Antes</button>
		<div id="holds" style={box === 'plain' ? 'margin:0 16px;height:240px;overflow:auto' : box === 'clip' ? 'position:relative;overflow:clip' : 'position:relative'}>
			<div style="position:relative;height:{Number(y) + 40}px"><div style="position:absolute;left:{x}px;top:{y}px;white-space:nowrap">{@render popover()}</div></div>
			<div style="height:{box === 'plain' ? 600 : after}px"><p id="empty">Nada que tocar</p><input id="far" aria-label="Lejos" /><button type="button" id="next">Después</button>
			<Popover bind:open={other} label="Otro" triggerClass="t-btn">{#snippet trigger()}<span id="another">Otro</span>{/snippet}<button type="button" id="in-other">Uno</button></Popover></div>
		</div>
	{/if}
	<output id="open">{drawn}</output><output id="layer">{layer}</output><output id="asked">{asked.join(' ')}</output><output id="chosen">{chosen}</output><output id="mail">{mail}</output>
</div>
