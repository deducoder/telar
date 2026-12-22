<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div class="t-group" id="group">
		<dl class="t-dl">
			<div class="t-dl-2" id="two">
				<dt>Pedido para llevar<small>Mesa de la entrada</small></dt>
				<dd>12:30</dd>
			</div>
			<div class="t-dl-1" id="one">
				<dt>Dirección</dt>
				<dd>Avenida de los Insurgentes Sur 1602, piso 4, colonia Crédito Constructor, alcaldía Benito Juárez</dd>
			</div>
		</dl>
	</div>
</div>
