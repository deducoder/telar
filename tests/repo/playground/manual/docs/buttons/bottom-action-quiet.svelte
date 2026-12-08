<script lang="ts">
	import BottomAction from '../../../../../../components/BottomAction/BottomAction.svelte';
</script>

<div class="t-screen">
	<div class="t-screen-body">
		<header class="t-pagehead"><h1>Proyecto uno</h1></header>
		<div style="display:flex;flex-direction:column;gap:8px">
			<a class="t-row" href="#">Elemento uno</a>
			<a class="t-row" href="#">Elemento dos</a>
			<a class="t-row" href="#">Elemento tres</a>
			<a class="t-row" href="#">Elemento cuatro</a>
		</div>
	</div>
	<BottomAction label="Cerrado ahora · ver selección" href="#" quiet />
</div>
