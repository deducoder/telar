<script lang="ts">
	// Options with a text at their end: one whose name and end text do not fit together at 390, one whose do, and one that cannot be chosen
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:8px">
	<label class="t-choice" id="long"><input class="t-radio" type="radio" name="pay" /><span>Transferencia</span><span class="x">Te pasan los datos al aceptar</span></label>
	<label class="t-choice" id="short"><input class="t-check" type="checkbox" /><span>Extra uno</span><span class="x">+$10</span></label>
	<label class="t-choice is-off" id="off"><input class="t-radio" type="radio" name="pay" disabled /><span>Recoger</span><span class="x">Cerrado hoy</span></label>
</div>
