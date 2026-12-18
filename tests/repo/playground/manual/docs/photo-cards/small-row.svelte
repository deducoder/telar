<script lang="ts">
	import CardRow from '../../../../../../components/CardRow/CardRow.svelte';
</script>

<div class="rowbox">
	<CardRow label="De la misma sección" small>
		<div class="t-card t-card--photo t-card--sell">
			<a class="t-card-ph" href="#elemento-uno"><span class="ph t-img"></span></a>
			<h4><a href="#elemento-uno">Elemento uno</a></h4>
			<div class="t-card-foot-sell"><span class="t-card-price"><b>$45</b></span></div>
		</div>
		<div class="t-card t-card--photo t-card--sell">
			<a class="t-card-ph" href="#elemento-dos"><span class="ph t-img t-img--empty"><span class="t-img-name" aria-hidden="true">Elemento dos con un nombre más largo</span></span></a>
			<h4><a href="#elemento-dos">Elemento dos con un nombre más largo</a></h4>
			<div class="t-card-foot-sell"><span class="t-card-price"><b>$38</b></span></div>
		</div>
		<div class="t-card t-card--photo t-card--sell">
			<a class="t-card-ph" href="#elemento-tres"><span class="ph t-img"></span></a>
			<h4><a href="#elemento-tres">Elemento tres</a></h4>
			<div class="t-card-foot-sell"><span class="t-card-price"><b>$52</b></span></div>
		</div>
	</CardRow>
</div>

<style>
	.rowbox{ width:328px;overflow:hidden;padding:0 16px 4px;margin:0 -16px;box-sizing:content-box}
</style>
