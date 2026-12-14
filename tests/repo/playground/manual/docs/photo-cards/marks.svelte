<script lang="ts">
	import Badge from '../../../../../../components/Badge/Badge.svelte';
	import TimeLeft from '../../../../../../components/TimeLeft/TimeLeft.svelte';

	const until = (minutes: number) => `Quedan ${minutes} min`;
</script>

<div class="t-cardgrid w328">
	<div class="t-card t-card--photo t-card--sell">
		<span class="t-card-ph">
			<span class="ph t-img"></span>
			<span class="t-card-tag">
				<Badge status="scheduled" label="Programado 18:00" />
			</span>
		</span>
		<h4>Antes de empezar</h4>
		<div class="t-card-foot-sell">
			<span class="t-card-price is-off">
				<b>$45</b>
			</span>
		</div>
	</div>
	<div class="t-card t-card--photo t-card--sell">
		<span class="t-card-ph">
			<span class="ph t-img"></span>
			<span class="t-card-tag">
				<TimeLeft minutes={95} warnAt={15} label={until} expiredLabel="Terminó" />
			</span>
		</span>
		<h4>En curso</h4>
		<div class="t-card-foot-sell">
			<span class="t-card-price">
				<b>$45</b>
			</span>
			<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
				</svg>
			</button>
		</div>
	</div>
	<div class="t-card t-card--photo t-card--sell">
		<span class="t-card-ph">
			<span class="ph t-img"></span>
			<span class="t-card-tag">
				<TimeLeft minutes={12} warnAt={15} label={until} expiredLabel="Terminó" />
			</span>
		</span>
		<h4>Cerca del final</h4>
		<div class="t-card-foot-sell">
			<span class="t-card-price">
				<b>$45</b>
			</span>
			<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
				</svg>
			</button>
		</div>
	</div>
	<div class="t-card t-card--photo t-card--sell">
		<span class="t-card-ph">
			<span class="ph t-img"></span>
			<span class="t-card-tag">
				<TimeLeft minutes={0} warnAt={15} label={until} expiredLabel="Terminó" />
			</span>
		</span>
		<h4>Terminado</h4>
		<div class="t-card-foot-sell">
			<span class="t-card-price is-off">
				<b>$45</b>
			</span>
		</div>
	</div>
	<div class="t-card t-card--photo t-card--sell">
		<span class="t-card-ph">
			<span class="ph t-img"></span>
			<span class="t-card-tag">
				<Badge tone="accent" label="−20%" />
			</span>
		</span>
		<h4>Con descuento</h4>
		<div class="t-card-foot-sell">
			<span class="t-card-price">
				<b>$48</b>
				<s>$60</s>
			</span>
			<button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar">
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
					<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
				</svg>
			</button>
		</div>
	</div>
</div>

<style>
	.w328{ width:328px}
</style>
