<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:8px">
	<label class="t-choice t-choice--2" id="short">
		<input type="checkbox" class="t-check" />
		<span>Opción corta<small id="second">Segunda línea breve</small></span>
		<span class="x" id="detail">$20</span>
	</label>
	<label class="t-choice t-choice--2" id="long">
		<input type="checkbox" class="t-check" />
		<span>Opción larga<small id="second-long">Una segunda línea muy larga que no cabe en el ancho de la fila y que debería recortarse después de dos líneas de texto para no crecer sin límite alguno en la pantalla del usuario final</small></span>
	</label>
</div>
