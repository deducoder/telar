<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<!-- A password hidden, one not yet written with its placeholder, and one shown, as PasswordField draws each -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:12px">
	<input id="hidden" class="t-input" type="password" value="secreta" aria-label="Contraseña" />
	<input id="empty" class="t-input" type="password" placeholder="Tu contraseña" aria-label="Contraseña vacía" />
	<input id="shown" class="t-input" type="text" value="secreta" aria-label="Contraseña visible" />
</div>
