<script lang="ts">
	// Rows whose second line is long or short, with and without `t-row--fixed`, as a link and as a row that opens
	let { theme = 'light' }: { theme?: string } = $props();

	const long = 'Av. de los Insurgentes Sur 1234, local 5, colonia Del Valle Centro, alcaldía Benito Juárez, Ciudad de México, entre la calle de un lado y la calle del otro';
</script>

<div class="telar" data-theme={theme} style="box-sizing:border-box;width:390px;padding:16px">
	<div class="t-stack">
		<a class="t-row t-row--fixed" id="fixed-long" href="#uno"><span>Sucursal uno<small>{long}</small></span></a>
		<a class="t-row t-row--fixed" id="fixed-short" href="#dos"><span>Sucursal dos<small>Detalle breve</small></span></a>
		<div class="t-row t-row--open t-row--fixed" id="open-long"><button class="t-row-open" type="button">Sucursal tres<small>{long}</small></button></div>
		<div class="t-row t-row--open t-row--fixed" id="open-short"><button class="t-row-open" type="button">Sucursal cuatro<small>Detalle breve</small></button></div>
		<a class="t-row" id="free-long" href="#cinco"><span>Sucursal cinco<small>{long}</small></span></a>
		<a class="t-row" id="free-short" href="#seis"><span>Sucursal seis<small>Detalle breve</small></span></a>
	</div>
</div>
