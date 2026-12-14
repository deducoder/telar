<script lang="ts">
	import CardRow from '../../../../../../components/CardRow/CardRow.svelte';

	const IMAGE = 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm40-80h480L570-480 450-320l-90-120-120 160Zm-40 80v-560 560Z';
</script>

<div class="rowbox">
	<CardRow label="De la misma sección" small>
		<div class="t-card t-card--photo t-card--sell">
			<a class="t-card-ph" href="#elemento-uno"><span class="ph t-img"></span></a>
			<h4><a href="#elemento-uno">Elemento uno</a></h4>
			<div class="t-card-foot-sell"><span class="t-card-price"><b>$45</b></span></div>
		</div>
		<div class="t-card t-card--photo t-card--sell">
			<a class="t-card-ph" href="#elemento-dos"><span class="ph t-img t-img--empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMAGE} /></svg></span></a>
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
