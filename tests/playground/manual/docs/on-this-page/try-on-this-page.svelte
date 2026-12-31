<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import OnThisPage from '../../../../../components/OnThisPage/OnThisPage.svelte';

	let { form = 'rail', sections = [], ...props }: { form?: string; sections?: ComponentProps<typeof OnThisPage>['sections']; [prop: string]: any } = $props();
</script>

{#if form === 'alone'}
	<OnThisPage sections={sections} {...props} />
{:else}
	<div style="height:320px;overflow-y:auto;padding:0 16px">
		{#if form === 'pills'}
			<OnThisPage sections={sections} {...props} />
		{:else if form === 'rail'}
			<div style="float:right;position:sticky;top:8px;width:132px;margin:8px 0 0 12px">
				<OnThisPage sections={sections} {...props} />
			</div>
		{:else}
			<div style="position:sticky;top:0;z-index:1;margin-inline:-16px;background:var(--surface)">
				<OnThisPage sections={sections} {...props} />
			</div>
		{/if}
		<h3 id="ensayo-titulo" style="margin:0;padding-top:12px;font:400 22px/28px var(--font-title)">Guía de inicio</h3>
		{#each sections as section (section.id)}
			<h4 id={section.id} style="margin:0;padding-top:12px;font:500 16px/24px var(--font-text);scroll-margin-top:64px">{section.title}</h4>
			<p style="margin:8px 0 0;min-height:120px;font:400 15px/22px var(--font-text);color:var(--text-muted)">El texto de esta sección.</p>
		{/each}
	</div>
{/if}
