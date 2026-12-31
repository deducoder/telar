<script lang="ts">
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';
	import Disclosure from '../../../../../components/Disclosure/Disclosure.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:8px">
	<Disclosure title="Historial" count={2}>
		<List label="Historial">
			<ListItem label="Se aceptó" value="10:45" />
			<ListItem label="Se recibió" value="10:41" />
		</List>
	</Disclosure>
	<Disclosure title="Participantes" count={2}>
		<List label="Participantes">
			<ListItem label="Ana Ruiz" detail="Diseño">
				{#snippet start()}<Avatar name="Ana Ruiz" decorative />{/snippet}
			</ListItem>
			<ListItem label="Luis Mora" detail="Ventas">
				{#snippet start()}<Avatar name="Luis Mora" decorative />{/snippet}
			</ListItem>
		</List>
	</Disclosure>
	<Disclosure title="Datos de envío" count={3}>
		<List label="Datos de envío">
			<ListItem label="Ciudad" value="Mérida" />
			<ListItem label="Colonia" value="Centro" />
			<ListItem label="Código postal" value="97000" />
		</List>
	</Disclosure>
</div>
