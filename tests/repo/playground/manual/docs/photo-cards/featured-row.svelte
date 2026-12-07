<script lang="ts">
	import CardRow from '../../../../../../components/CardRow/CardRow.svelte';
</script>

<div class="rowbox">
	<CardRow label="Destacados">
		<div class="t-card t-card--photo t-card--sell t-card--feature">
			<span class="t-card-ph">
				<span class="ph t-img"></span>
				<span class="t-card-tag">
					<span class="t-badge t-badge--accent">Hasta 17:00</span>
				</span>
			</span>
			<h4>Elemento destacado uno</h4>
			<p class="t-card-desc">Descripción breve del elemento</p>
			<div class="t-card-foot-sell">
				<span class="t-card-price">
					<b>$48</b>
				</span>
				<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
						<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
					</svg>
				</button>
			</div>
		</div>
		<div class="t-card t-card--photo t-card--sell t-card--feature">
			<span class="t-card-ph">
				<span class="ph t-img"></span>
			</span>
			<h4>Elemento destacado dos</h4>
			<p class="t-card-desc">Descripción breve del elemento</p>
			<div class="t-card-foot-sell">
				<span class="t-card-price">
					<b>$52</b>
				</span>
				<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
						<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
					</svg>
				</button>
			</div>
		</div>
		<div class="t-card t-card--photo t-card--sell t-card--feature">
			<span class="t-card-ph">
				<span class="ph t-img"></span>
			</span>
			<h4>Elemento tres</h4>
			<p class="t-card-desc">Descripción breve</p>
			<div class="t-card-foot-sell">
				<span class="t-card-price">
					<b>$40</b>
				</span>
				<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar">
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
						<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
					</svg>
				</button>
			</div>
		</div>
	</CardRow>
</div>

<style>
	.rowbox{ width:328px;overflow:hidden;padding:0 16px;margin:0 -16px;box-sizing:content-box}
</style>
