<script lang="ts">
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';
</script>

<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:20px 12px">
	<div style="display:flex;flex-direction:column;align-items:center;gap:8px">
		<Avatar name="Ana Ruiz" src="/ana.jpg" />
		<span class="t-help">Foto</span>
	</div>
	<div style="display:flex;flex-direction:column;align-items:center;gap:8px">
		<Avatar name="Luis Mora" />
		<span class="t-help">Iniciales</span>
	</div>
	<div style="display:flex;flex-direction:column;align-items:center;gap:8px">
		<Avatar name="Mariana" />
		<span class="t-help">Una palabra</span>
	</div>
	<div style="display:flex;flex-direction:column;align-items:center;gap:8px">
		<Avatar name="55 1234 5678" />
		<span class="t-help">Sin letras</span>
	</div>
</div>
