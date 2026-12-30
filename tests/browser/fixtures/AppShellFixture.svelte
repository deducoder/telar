<script lang="ts">
	import AppShell from '../../../components/AppShell/AppShell.svelte';
	import Badge from '../../../components/Badge/Badge.svelte';
	import SummaryBar from '../../../components/SummaryBar/SummaryBar.svelte';

	let { theme = 'light', lines = '3', panel = '', back = '', summary = '', action = '', subtitle = '', sticky = '', status = '' }: { theme?: string; lines?: string; panel?: string; back?: string; summary?: string; action?: string; subtitle?: string; sticky?: string; status?: string } = $props();
	const rows = $derived(Array.from({ length: Number(lines) }, (_, at) => at + 1));
	const LISTS: Record<string, string[]> = { list: ['Crear', 'Buscar', 'Compartir'], long: ['Marcar entregado', 'Compartir', 'Duplicar'] };
	const icon = 'M200-200h560v-560H200v560Z';
	const tabs = ['Inicio', 'Elementos', 'Cuenta'].map((label) => ({ href: `#${label}`, label, icon }));
</script>

{#snippet nav()}<nav class="t-sidenav" aria-label="Principal">{#each tabs as tab, at (tab.label)}<a href={tab.href} aria-current={at === 1 ? 'page' : undefined}><span>{tab.label}</span></a>{/each}</nav>{/snippet}
{#snippet actions()}{#if action === 'icon'}<button type="button" class="t-iconbtn" aria-label="Crear">+</button>{:else}<button type="button" class="t-btn">Acción</button>{/if}{/snippet}
{#snippet state()}<Badge label={status} status="running" />{/snippet}
{#snippet side()}<aside class="t-sidepanel">Detalle</aside>{/snippet}
{#snippet selection()}<SummaryBar visible title="2 elementos" actionLabel="Continuar" />{/snippet}

<div class="telar" data-theme={theme}>
	<AppShell title="Elementos" subtitle={subtitle || undefined} sticky={!!sticky} back={back ? { href: '#origen', label: 'Regresar' } : undefined} {nav} status={status ? state : undefined} actions={LISTS[action] ? LISTS[action].map((label) => ({ label, icon })) : actions} panel={panel ? side : undefined} summary={summary ? selection : undefined} {tabs} current={1} label="Principal">
		<label class="t-field" style="flex:none"><span>Buscar</span><input id="search" class="t-input" /></label>
		<div id="list" style="display:flex;flex-direction:column;gap:8px">
			{#each rows as row (row)}<a class="t-row" href="#{row}">Elemento {row}</a>{/each}
		</div>
	</AppShell>
</div>
