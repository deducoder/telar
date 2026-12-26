<script lang="ts">
	import TextArea from '../../../../../components/TextArea/TextArea.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:20px">
	<TextArea label="Notas" optional="opcional" help="Solo las ve tu equipo." maxlength={140} count={(written, max) => `${written} de ${max}`} />
	<TextArea label="Dirección" value="Centro" error="Escribe la calle y el número." submitted />
</div>
