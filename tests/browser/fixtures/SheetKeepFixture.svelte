<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	// `dirty`: the section One has changes; `rootDirty`: the sheet under it has them; `deepDirty`: the section Three has them. A screen with changes
	// asks before it is left, with a Dialog of the product
	let { theme = 'light', dirty = false, rootDirty = false, deepDirty = false }: { theme?: string; dirty?: boolean; rootDirty?: boolean; deepDirty?: boolean } = $props();
	let open = $state(false);
	let one = $state(false);
	let two = $state(false);
	let three = $state(false);
	let four = $state(false);
	let other = $state(false);
	// Sections that the product draws only while they are open, one or the other
	let drawn = $state('');
	let size = $state<'half' | 'full'>('half');
	let name = $state('');
	let note = $state('');
	let deep = $state('');
	const w = window as unknown as { __log: string[] };
	w.__log = [];
	let asking = $state(false);
	let leaves = () => {};
	/** A tap out and a pull down ask to close the whole sheet; the arrow and Escape, only the screen that shows. */
	const asks = (screen: 'root' | 'one' | 'three', changed: boolean) => (by: string) => {
		if (!changed) return true;
		asking = true;
		leaves = () => {
			const whole = screen === 'root' || by === 'veil' || by === 'drag';
			w.__log.push(whole ? 'root' : screen);
			if (whole) open = false;
			else if (screen === 'one') one = false;
			else three = false;
		};
		return false;
	};
	function discard() {
		asking = false;
		leaves();
	}
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="open" onclick={() => (open = true)}>Open</button>
	<button type="button" id="shut" onclick={() => (open = false)}>Shut</button>
	<Sheet bind:open bind:size title="Item" closeLabel="Close" beforeclose={asks('root', rootDirty)} onclose={() => w.__log.push('root')}>
		<label class="t-label" for="name">Name</label>
		<input class="t-input" id="name" bind:value={name} />
		{#each Array.from({ length: 30 }, (_, i) => i + 1) as n (n)}
			<p style="margin:0;flex:none;height:32px">Row {n}</p>
		{/each}
		<button type="button" id="open-one" onclick={() => (one = true)}>One</button>
		<button type="button" id="grow" onclick={() => (size = 'full')}>Grow</button>
		<Sheet bind:open={one} section size="full" title="One" closeLabel="Close" backLabel="Back" beforeclose={asks('one', dirty)} onclose={() => w.__log.push('one')}>
			<input class="t-input" id="note" aria-label="Note" bind:value={note} />
			{#each Array.from({ length: 30 }, (_, i) => i + 1) as n (n)}
				<p style="margin:0;flex:none;height:32px">Line {n}</p>
			{/each}
			<button type="button" id="open-two" onclick={() => (two = true)}>Two</button>
		</Sheet>
	</Sheet>
	<Sheet bind:open={two} section title="Two" closeLabel="Close" backLabel="Back" onclose={() => w.__log.push('two')}>
		<p id="deep" style="margin:0">Deep</p>
		<input class="t-input" id="kept" aria-label="Kept" />
		<button type="button" id="draw-a" onclick={() => (drawn = 'a')}>Draw A</button>
		<button type="button" id="draw-b" onclick={() => (drawn = 'b')}>Draw B</button>
		<button type="button" id="open-three" onclick={() => (three = true)}>Three</button>
	</Sheet>
	<Sheet bind:open={three} section title="Three" closeLabel="Close" backLabel="Back" beforeclose={asks('three', deepDirty)} onclose={() => w.__log.push('three')}>
		<input class="t-input" id="deepest" aria-label="Deepest" bind:value={deep} />
		<button type="button" id="open-four" onclick={() => (four = true)}>Four</button>
		<button
			type="button"
			id="swap"
			onclick={() => {
				other = true;
				three = false;
			}}>Swap</button
		>
	</Sheet>
	<Sheet bind:open={four} section title="Four" closeLabel="Close" backLabel="Back" onclose={() => w.__log.push('four')}>
		<p style="margin:0">Too deep</p>
	</Sheet>
	{#if drawn === 'a'}
		<Sheet open section title="A" closeLabel="Close" backLabel="Back" onclose={() => (drawn = '')}><p style="margin:0">A</p></Sheet>
	{:else if drawn === 'b'}
		<Sheet open section title="B" closeLabel="Close" backLabel="Back" onclose={() => (drawn = '')}><p style="margin:0">B</p></Sheet>
	{/if}
	<Sheet bind:open={other} section title="Other" closeLabel="Close" backLabel="Back" onclose={() => w.__log.push('other')}>
		<p style="margin:0">In the place of Three</p>
	</Sheet>
	<Dialog bind:open={asking} role="alertdialog" label="¿Descartar los cambios?">
		{#snippet header()}<h2>¿Descartar los cambios?</h2>{/snippet}
		<p style="margin:0">Los cambios que no guardaste se perderán.</p>
		{#snippet footer()}
			<div class="t-decide">
				<Button variant="text" onclick={() => (asking = false)}>Seguir editando</Button>
				<Button variant="destructive" onclick={discard}>Descartar</Button>
			</div>
		{/snippet}
	</Dialog>
</div>
