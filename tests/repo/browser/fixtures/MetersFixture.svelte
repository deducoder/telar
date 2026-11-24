<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px">
	<div class="t-group" id="group">
		<div class="t-line"><span>Plan actual<small>Hasta el 2 de diciembre</small></span></div>
		<div class="t-meters">
			<div class="t-meter" id="a"><span><span>Elementos</span><span>32 de 100</span></span><span class="track"><i style="width:32%"></i></span></div>
			<div class="t-meter is-full" id="full"><span><span>Fotos</span><span>50 de 50 · lleno</span></span><span class="track"><i style="width:100%"></i></span></div>
			<div class="t-meter" id="b"><span><span>Espacios</span><span>7 de 30</span></span><span class="track"><i style="width:23%"></i></span></div>
		</div>
	</div>
	<div class="t-meters" id="loose" style="margin-top:16px">
		<div class="t-meter" id="l1"><span><span>Elementos</span><span>32 de 100</span></span><span class="track"><i style="width:32%"></i></span></div>
		<div class="t-meter" id="l2"><span><span>Espacios</span><span>7 de 30</span></span><span class="track"><i style="width:23%"></i></span></div>
	</div>
	<div class="t-meter" id="alone" style="margin-top:16px"><span><span>Solo</span><span>3 de 10</span></span><span class="track"><i style="width:30%"></i></span></div>
</div>
