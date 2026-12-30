<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import TimeLeft from '../../../../../components/TimeLeft/TimeLeft.svelte';
</script>

<article class="t-card" style="width:100%;max-width:360px;margin-inline:auto">
	<div class="t-card-head">
		<div><h4>Elemento uno</h4><span>Falta una firma</span></div>
		<TimeLeft minutes={12} warnAt={15} label={(minutes) => `${minutes} min`} expiredLabel="Terminó" />
	</div>
	<Button>Firmar</Button>
</article>
