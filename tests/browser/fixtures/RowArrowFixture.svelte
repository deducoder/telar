<script lang="ts">
	// A loose row with its arrow above a group of rows with theirs, as a screen puts them.
	let { theme = 'light' }: { theme?: string } = $props();
	const chev = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px;width:358px">
	<a class="t-row" href="#a" id="loose"><span>Datos de acceso<small>Correo y contraseña</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={chev} /></svg></a>
	<div class="t-group">
		<div class="t-dl">
			<a class="t-dl-row" href="#b" id="grouped">Idioma<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={chev} /></svg></a>
			<a class="t-dl-row" href="#c">Avisos<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={chev} /></svg></a>
		</div>
	</div>
</div>
