<script lang="ts">
	import Badge from '../../../../components/Badge/Badge.svelte';
	import TimeLeft from '../../../../components/TimeLeft/TimeLeft.svelte';

	let { theme = 'light', photo = '#808080' }: { theme?: string; photo?: string } = $props();
	const ADD = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	const label = (m: number) => `Hasta ${m} min`;
	const sizes = [
		['grid', 't-card t-card--photo t-card--sell'],
		['feature', 't-card t-card--photo t-card--sell t-card--feature'],
		['wide', 't-card t-card--photo t-card--sell t-card--wide'],
		['side', 't-card t-card--photo t-card--sell t-card--side'],
		['side-sm', 't-card t-card--photo t-card--sell t-card--side t-card--side-sm']
	] as const;
</script>

{#snippet add()}
	<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ADD} /></svg></button>
{/snippet}

{#snippet foot(price: string, was: string | undefined, off: boolean)}
	<div class="t-card-foot-sell"><span class={off ? 't-card-price is-off' : 't-card-price'}><b>{price}</b>{#if was}<s>{was}</s>{/if}</span>{#if !off}{@render add()}{/if}</div>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;width:390px;display:flex;flex-direction:column;gap:16px">
	<div id="grid" class="t-cardgrid">
		<div class="t-card t-card--photo t-card--sell" id="scheduled"><span class="t-card-ph"><span class="ph t-img" style="background:{photo}"></span><span class="t-card-tag"><Badge status="scheduled" label="Programado 18:00" /></span></span><h4>Empieza más tarde</h4>{@render foot('$45', undefined, true)}</div>
		<div class="t-card t-card--photo t-card--sell" id="running"><span class="t-card-ph"><span class="ph t-img" style="background:{photo}"></span><span class="t-card-tag"><TimeLeft minutes={40} warnAt={10} {label} expiredLabel="Terminó" /></span></span><h4>En curso</h4>{@render foot('$45', undefined, false)}</div>
		<div class="t-card t-card--photo t-card--sell" id="warning"><span class="t-card-ph"><span class="ph t-img" style="background:{photo}"></span><span class="t-card-tag"><TimeLeft minutes={6} warnAt={10} {label} expiredLabel="Terminó" /></span></span><h4>Cerca del final</h4>{@render foot('$45', undefined, false)}</div>
		<div class="t-card t-card--photo t-card--sell" id="expired"><span class="t-card-ph"><span class="ph t-img" style="background:{photo}"></span><span class="t-card-tag"><TimeLeft minutes={0} warnAt={10} {label} expiredLabel="Terminó" /></span></span><h4>Terminado</h4>{@render foot('$45', undefined, true)}</div>
		<div class="t-card t-card--photo t-card--sell" id="discount"><span class="t-card-ph"><span class="ph t-img" style="background:{photo}"></span><span class="t-card-tag"><Badge tone="accent" label="−20%" /></span></span><h4>Con descuento</h4>{@render foot('$48', '$60', false)}</div>
		<div class="t-card t-card--photo t-card--sell" id="both"><span class="t-card-ph"><span class="ph t-img" style="background:{photo}"></span><span class="t-card-tag"><TimeLeft minutes={40} warnAt={10} {label} expiredLabel="Terminó" /></span></span><h4>Con tiempo y descuento</h4>{@render foot('$48', '$60', false)}</div>
	</div>
	{#each sizes as [id, cls] (id)}
		<div class={cls} id="size-{id}" style={id === 'wide' ? '' : id === 'feature' ? '' : 'width:100%'}>
			<span class="t-card-ph"><span class="ph t-img" style="background:{photo}"></span><span class="t-card-tag"><Badge tone="accent" label="−20%" /></span></span>
			{#if id === 'wide'}
				<div class="t-card-plate"><h4>Grande</h4>{@render foot('$48', '$60', false)}</div>
			{:else if id.startsWith('side')}
				<div class="t-card-b"><h4>Horizontal</h4><p class="t-card-desc">Descripción</p>{@render foot('$48', '$60', false)}</div>
			{:else}
				<h4>{id}</h4>{@render foot('$48', '$60', false)}
			{/if}
		</div>
	{/each}
</div>
