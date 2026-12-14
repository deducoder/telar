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
		<div class="t-card t-card--photo t-card--sell t-card--side">
			<span class="t-card-ph">
				<span class="ph t-img"></span>
			</span>
			<div class="t-card-b">
				<h4>Elemento destacado uno</h4>
				<p class="t-card-desc">Descripción breve del elemento</p>
				<div class="t-card-foot-sell">
					<span class="t-card-price">
						<b>$85</b>
					</span>
					<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar">
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
							<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
						</svg>
					</button>
				</div>
			</div>
		</div>
		<div class="t-card t-card--photo t-card--sell t-card--side">
			<span class="t-card-ph">
				<span class="ph t-img"></span>
			</span>
			<div class="t-card-b">
				<h4>Elemento destacado dos con un nombre en dos líneas</h4>
				<p class="t-card-desc">Descripción breve del elemento</p>
				<div class="t-card-foot-sell">
					<span class="t-card-price">
						<b>$90</b>
					</span>
					<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar">
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
							<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
						</svg>
					</button>
				</div>
			</div>
		</div>
		<div class="t-card t-card--photo t-card--sell t-card--side">
			<span class="t-card-ph">
				<span class="ph t-img"></span>
			</span>
			<div class="t-card-b">
				<h4>Elemento destacado tres</h4>
				<p class="t-card-desc">Descripción breve del elemento</p>
				<div class="t-card-foot-sell">
					<span class="t-card-price">
						<b>$95</b>
					</span>
					<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar">
						<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
							<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
						</svg>
					</button>
				</div>
			</div>
		</div>
	</CardRow>
	<PageDots count={3} position={(n, total) => `${n} de ${total}`} />
</div>

<style>
	.rowbox{ width:328px;overflow:hidden;padding:0 16px 4px;margin:0 -16px;box-sizing:content-box}
</style>
