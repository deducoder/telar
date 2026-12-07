<script lang="ts">
	import CardRow from '../../../../../../components/CardRow/CardRow.svelte';
	import PageDots from '../../../../../../components/PageDots/PageDots.svelte';

	// The row starts on its last card, as if the person had slid it there
	const atEnd = (box: HTMLElement) => {
		const row = box.querySelector<HTMLElement>('.t-cardrow')!;
		requestAnimationFrame(() => row.scrollTo({ left: row.scrollWidth, behavior: 'instant' }));
	};
</script>

<div class="rowbox" {@attach atEnd}>
	<CardRow label="Destacados" full>
			<div class="t-card t-card--photo t-card--sell t-card--wide">
				<span class="t-card-ph"><span class="ph t-img"></span></span>
				<h4>Elemento destacado uno</h4>
				<p class="t-card-desc">Descripción del elemento, en dos renglones como máximo.</p>
				<div class="t-card-foot-sell"><span class="t-card-price"><b>$85</b></span><button type="button" class="t-btn t-btn--primary t-btn--small">Agregar</button></div>
			</div>
			<div class="t-card t-card--photo t-card--sell t-card--wide">
				<span class="t-card-ph"><span class="ph t-img"></span></span>
				<h4>Elemento destacado dos</h4>
				<p class="t-card-desc">Descripción del elemento, en dos renglones como máximo.</p>
				<div class="t-card-foot-sell"><span class="t-card-price"><b>$90</b></span><button type="button" class="t-btn t-btn--primary t-btn--small">Agregar</button></div>
			</div>
			<div class="t-card t-card--photo t-card--sell t-card--wide">
				<span class="t-card-ph"><span class="ph t-img"></span></span>
				<h4>Elemento destacado tres</h4>
				<p class="t-card-desc">Descripción del elemento, en dos renglones como máximo.</p>
				<div class="t-card-foot-sell"><span class="t-card-price"><b>$95</b></span><button type="button" class="t-btn t-btn--primary t-btn--small">Agregar</button></div>
			</div>
	</CardRow>
	<PageDots count={3} position={(n, total) => `${n} de ${total}`} />
</div>

<style>
	.rowbox{ width:328px;overflow:hidden;padding:0 16px 4px;margin:0 -16px;box-sizing:content-box}
</style>
