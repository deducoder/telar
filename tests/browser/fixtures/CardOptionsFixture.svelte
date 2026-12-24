<script lang="ts">
	import Button from '../../../components/Button/Button.svelte';
	import Card from '../../../components/Card/Card.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
	import Tooltip from '../../../components/Tooltip/Tooltip.svelte';

	let { theme = 'light', href }: { theme?: string; href?: string } = $props();
	const items = [{ value: 'edit', label: 'Editar' }, { value: 'copy', label: 'Duplicar' }, { value: 'share', label: 'Compartir' }, { value: 'drop', label: 'Archivar' }];
	/** The options touched, in order. */
	let touched = $state<string[]>([]);
	const touch = (what: string) => () => touched.push(what);
</script>

{#snippet alone()}<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Opciones" onclick={touch('alone')}>⋮</button>{/snippet}
{#snippet wrapped()}<div><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Opciones" onclick={touch('wrapped')}>⋮</button></div>{/snippet}
{#snippet tooltip()}<Tooltip label="Opciones" buttonClass="t-iconbtn t-iconbtn--plain" onclick={touch('tooltip')}>⋮</Tooltip>{/snippet}
{#snippet deep()}<div><Tooltip label="Opciones" buttonClass="t-iconbtn t-iconbtn--plain" onclick={touch('deep')}>⋮</Tooltip></div>{/snippet}
{#snippet button()}<div><Button variant="text" small onclick={touch('button')}>Editar</Button></div>{/snippet}
{#snippet menu()}<Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" {items} onselect={touch('menu')}>{#snippet trigger()}⋮{/snippet}</Menu>{/snippet}
{#snippet menuInside()}<div><Menu label="Opciones" triggerClass="t-iconbtn t-iconbtn--plain" {items} onselect={touch('menuInside')}>{#snippet trigger()}⋮{/snippet}</Menu></div>{/snippet}

<!-- Every way of giving a card its options: alone, inside a box of the product, and with the pieces of Telar that wrap their button -->
<div class="telar" data-theme={theme} data-touched={touched.join(' ')} style="background:var(--surface);color:var(--text);padding:16px;width:390px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px">
	{#each Object.entries({ alone, wrapped, tooltip, deep, button, menu, menuInside }) as [id, options] (id)}
		<div {id}><Card title="Taller de dibujo" detail="Sábados, 10:00" {href} {options}><p>Quedan 4 lugares.</p></Card></div>
	{/each}
</div>
