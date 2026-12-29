<script lang="ts" module>
	export const piece = {
		title: 'Action bar',
		board: 'Action bar',
		states: [
			'Three',
			'One',
			'Two',
			'Four or more',
			'Small',
			'One off',
			'Hover',
			'Pressed',
			'Focus',
			'Long names'
		],
		checks: {
			'Three': '.t-chosenbar.is-open .t-chosenbar-act:nth-of-type(3)',
			'One': '.t-chosenbar-act:only-of-type',
			'Two': '.t-chosenbar-act:nth-of-type(2):last-of-type',
			'Four or more': '.t-chosenbar-act[aria-haspopup="menu"]',
			'Small': '.t-chosenbar.is-small',
			'One off': '.t-chosenbar-act:disabled',
			'Hover': '.t-chosenbar-act.is-hover',
			'Pressed': '.t-chosenbar-act.is-active',
			'Focus': '.t-chosenbar-act.is-focus',
			'Long names': '.t-chosenbar-body.is-own'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import ActionBar from '../../../components/ActionBar/ActionBar.svelte';

	const EXPORT = { label: 'Exportar', icon: 'M440-320v-326L336-542l-56-58 200-200 200 200-56 58-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z' };
	const ARCHIVE = { label: 'Archivar', icon: 'm480-240 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160ZM200-640v440h560v-440H200Zm0 520q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T250-840h460q18 0 34.5 7.5T772-811l50 61q9 11 13.5 24t4.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Z' };
	const TRASH = { label: 'Eliminar', icon: 'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z' };
	const THREE = [EXPORT, ARCHIVE, TRASH];
	// Each bar is over a box of its own that scrolls, so it does not change with the page of the gallery
	const boxes = $state<(HTMLElement | undefined)[]>([]);
	/** The bar, or its first action, held in a state. */
	const held = (selector: string, name: string) => (frame: HTMLElement) => frame.querySelector(selector)!.classList.add(name);
</script>

<State name="Three"><div class="frame"><div class="scroll" bind:this={boxes[0]}></div><ActionBar open label="Con lo elegido" actions={THREE} scroller={boxes[0]} /></div></State>
<State name="One"><div class="frame"><div class="scroll" bind:this={boxes[1]}></div><ActionBar open label="Con lo elegido" actions={[EXPORT]} scroller={boxes[1]} /></div></State>
<State name="Two"><div class="frame"><div class="scroll" bind:this={boxes[2]}></div><ActionBar open label="Con lo elegido" actions={[EXPORT, TRASH]} scroller={boxes[2]} /></div></State>
<State name="Four or more"><div class="frame"><div class="scroll" bind:this={boxes[3]}></div><ActionBar open label="Con lo elegido" actions={[...THREE, EXPORT]} moreLabel="Más" scroller={boxes[3]} /></div></State>
<State name="Small"><div class="frame" {@attach held('.t-chosenbar', 'is-small')}><div class="scroll" bind:this={boxes[4]}></div><ActionBar open label="Con lo elegido" actions={THREE} scroller={boxes[4]} /></div></State>
<State name="One off"><div class="frame"><div class="scroll" bind:this={boxes[5]}></div><ActionBar open label="Con lo elegido" actions={[EXPORT, { ...ARCHIVE, disabled: true }, TRASH]} scroller={boxes[5]} /></div></State>
<State name="Hover"><div class="frame" {@attach held('.t-chosenbar-act', 'is-hover')}><div class="scroll" bind:this={boxes[6]}></div><ActionBar open label="Con lo elegido" actions={THREE} scroller={boxes[6]} /></div></State>
<State name="Pressed"><div class="frame" {@attach held('.t-chosenbar-act', 'is-active')}><div class="scroll" bind:this={boxes[7]}></div><ActionBar open label="Con lo elegido" actions={THREE} scroller={boxes[7]} /></div></State>
<State name="Focus"><div class="frame" {@attach held('.t-chosenbar-act', 'is-focus')}><div class="scroll" bind:this={boxes[8]}></div><ActionBar open label="Con lo elegido" actions={THREE} scroller={boxes[8]} /></div></State>
<State name="Long names"><div class="frame"><div class="scroll" bind:this={boxes[9]}></div><ActionBar open label="Con lo elegido" actions={[{ ...EXPORT, label: 'Descargar todas las fotos' }, { ...ARCHIVE, label: 'Mover' }, TRASH]} scroller={boxes[9]} /></div></State>

<style>
	.frame {
		position: relative;
		height: 120px;
		overflow: hidden;
		transform: translateZ(0);
		border: 1px solid var(--line);
		border-radius: var(--radius-card);
		background: var(--surface);
	}
	.scroll {
		position: absolute;
		inset: 0;
		overflow: auto;
	}
</style>
