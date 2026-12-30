<script lang="ts" module>
	export const piece = {
		title: 'AppBar',
		board: 'App bar',
		states: [
			'Title only',
			'With a line',
			'With back',
			'With its state',
			'One action',
			'Two actions',
			'Three actions',
			'Four actions',
			'All in the menu',
			'Your own buttons',
			'Long title',
			'As the page scrolls',
			'As a detail scrolls',
			'Hover',
			'Pressed',
			'Focus'
		],
		checks: {
			'Title only': 'header.t-appbar > .t-appbar-title > .t-appbar-head > h1',
			'With a line': '.t-appbar-title > .t-appbar-head + p',
			'With back': '.t-appbar--back .t-appbar-back a.t-iconbtn[href]',
			'With its state': '.t-appbar-head > h1 + .t-appbar-mark > .t-badge',
			'One action': '.t-appbar-acts--list > .t-tipwrap > .t-iconbtn',
			'Two actions': '.t-appbar-acts--list > .t-headpill .t-iconbtn',
			'Three actions': '.t-headpill > .t-tipwrap:nth-child(3) > .t-iconbtn',
			'Four actions': '.t-headpill > :nth-child(3) .t-iconbtn[aria-haspopup="menu"]',
			'All in the menu': '.t-appbar.is-away .t-appbar-acts--list .t-iconbtn[aria-haspopup="menu"]',
			'Your own buttons': '.t-appbar-acts:not(.t-appbar-acts--list) > .t-headpill',
			'Long title': '.t-appbar--back h1',
			'As the page scrolls': '.t-appbar--sticky.is-over.is-away .t-appbar-name',
			'As a detail scrolls': '.t-appbar--sticky.is-over.is-away .t-appbar-now .t-badge',
			'Hover': '.t-appbar .t-iconbtn.is-hover',
			'Pressed': '.t-appbar .t-iconbtn.is-active',
			'Focus': '.t-appbar .t-iconbtn.is-focus'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import AppBar from '../../../components/AppBar/AppBar.svelte';
	import Badge from '../../../components/Badge/Badge.svelte';
	import HeadPill from '../../../components/HeadPill/HeadPill.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';

	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const SEARCH = 'M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z';
	const SHARE = 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z';
	const BACK = { href: '#inicio', label: 'Regresar a Inicio', name: 'Inicio' };
	const actions = [
		{ label: 'Crear', icon: ADD },
		{ label: 'Buscar', icon: SEARCH },
		{ label: 'Compartir', icon: SHARE }
	];
	const four = [...actions, { label: 'Imprimir', icon: SHARE }];
	let list = $state<HTMLElement>();
	let long = $state<HTMLElement>();
	let detail = $state<HTMLElement>();

	/** Its buttons, held in a state of the pointer or the keyboard. */
	const held = (name: string) => (line: HTMLElement) => {
		for (const one of line.querySelectorAll('.t-iconbtn,.t-btn')) one.classList.add(name);
	};
	/** A box that is already scrolled, as a list a person has gone down. */
	const down = (box: HTMLElement) => {
		const go = () => box.scrollTo(0, 160);
		const sizes = new ResizeObserver(go);
		sizes.observe(box);
		return () => sizes.disconnect();
	};
</script>

{#snippet own()}
	<HeadPill label="Acciones de la página">
		<IconButton label="Buscar" variant="text"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SEARCH} /></svg></IconButton>
		<IconButton label="Compartir" variant="text"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={SHARE} /></svg></IconButton>
	</HeadPill>
{/snippet}
{#snippet mark()}<Badge label="En curso" status="running" />{/snippet}
{#snippet rows()}{#each { length: 8 } as _, at (at)}<div class="t-row"><span>Elemento {at + 1}</span></div>{/each}{/snippet}

<State name="Title only"><AppBar title="Elementos" /></State>
<State name="With a line"><AppBar title="Elementos" subtitle="Los de hoy, del más nuevo al más viejo." /></State>
<State name="With back"><AppBar title="Elemento 1042" back={BACK} /></State>
<State name="With its state"><AppBar title="Elemento 1042" back={BACK} status={mark} /></State>
<State name="One action"><AppBar title="Elementos" actions={actions.slice(0, 1)} /></State>
<State name="Two actions"><AppBar title="Elementos" back={BACK} actions={actions.slice(0, 2)} /></State>
<State name="Three actions"><AppBar title="Elementos" back={BACK} {actions} /></State>
<State name="Four actions"><AppBar title="Elementos" back={BACK} actions={four} /></State>
<State name="All in the menu"><div class="box" bind:this={long} {@attach down}><div class="t-screen"><div class="t-screen-body"><AppBar title="Elementos por entregar en el centro" back={BACK} {actions} sticky scroller={long} />{@render rows()}</div></div></div></State>
<State name="Your own buttons"><AppBar title="Elementos" actions={own} /></State>
<State name="Long title"><AppBar title="Elementos de la sucursal del centro histórico de la ciudad, abiertos desde la mañana" back={BACK} actions={actions.slice(0, 2)} /></State>
<State name="As the page scrolls"><div class="box" bind:this={list} {@attach down}><div class="t-screen"><div class="t-screen-body"><AppBar title="Elementos" back={BACK} actions={actions.slice(0, 2)} sticky scroller={list} />{@render rows()}</div></div></div></State>
<State name="As a detail scrolls"><div class="box box--wide" bind:this={detail} {@attach down}><AppBar title="Elemento 1042" back={BACK} status={mark} {actions} sticky scroller={detail} />{@render rows()}</div></State>
<State name="Hover"><div {@attach held('is-hover')}><AppBar title="Elementos" back={BACK} actions={actions.slice(0, 2)} /></div></State>
<State name="Pressed"><div {@attach held('is-active')}><AppBar title="Elementos" back={BACK} actions={actions.slice(0, 2)} /></div></State>
<State name="Focus"><div {@attach held('is-focus')}><AppBar title="Elementos" back={BACK} actions={actions.slice(0, 2)} /></div></State>

<style>
	/* The screen of a phone, which scrolls in its box */
	.box {
		box-sizing: border-box;
		height: 220px;
		border: 1px solid var(--line);
		border-radius: var(--radius-block);
		background: var(--surface);
		overflow: auto;
	}
	.box--wide {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 16px;
	}
	.box--wide > :global(*) {
		flex: none;
	}
	.box > .t-screen {
		min-height: 100%;
	}
</style>
