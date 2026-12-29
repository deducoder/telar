<script lang="ts">
	import Link from '../../../../../components/Link/Link.svelte';
	import Tooltip from '../../../../../components/Tooltip/Tooltip.svelte';
</script>

<p style="margin:0;font:400 16px/24px var(--font-text)">
	Los cambios se guardan en
	<Tooltip text="Puedes volver a cualquiera de los últimos 30 días">
		<Link inline href="#historial">el historial</Link>
	</Tooltip>
	cada vez que sales.
</p>
