<script lang="ts">
	import AppBar from '../../../../../components/AppBar/AppBar.svelte';
	import BottomAction from '../../../../../components/BottomAction/BottomAction.svelte';

	let { ...props }: { [prop: string]: any } = $props();
</script>

<div class="t-screen">
	<div class="t-screen-body">
		<AppBar title="Proyecto uno" />
		<div style="display:flex;flex-direction:column;gap:8px">
			<a class="t-row" href="#">Elemento uno</a>
			<a class="t-row" href="#">Elemento dos</a>
			<a class="t-row" href="#">Elemento tres</a>
			<a class="t-row" href="#">Elemento cuatro</a>
		</div>
	</div>
	<BottomAction {...props} />
</div>
