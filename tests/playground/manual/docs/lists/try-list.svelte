<script lang="ts">
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';
	import List from '../../../../../components/List/List.svelte';
	import ListItem from '../../../../../components/ListItem/ListItem.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	const PERSON = 'M367-527q-47-47-47-113t47-113q47-47 113-47t113 47q47 47 47 113t-47 113q-47 47-113 47t-113-47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Zm80-80h480v-32q0-11-5.5-20T700-306q-54-27-109-40.5T480-360q-56 0-111 13.5T260-306q-9 5-14.5 14t-5.5 20v32Zm296.5-343.5Q560-607 560-640t-23.5-56.5Q513-720 480-720t-56.5 23.5Q400-673 400-640t23.5 56.5Q447-560 480-560t56.5-23.5ZM480-640Zm0 400Z';
	const BELL = 'M160-200v-80h80v-280q0-83 50-147.5T420-792v-28q0-25 17.5-42.5T480-880q25 0 42.5 17.5T540-820v28q80 20 130 84.5T720-560v280h80v80H160Zm320-300Zm0 420q-33 0-56.5-23.5T400-160h160q0 33-23.5 56.5T480-80ZM320-280h320v-280q0-66-47-113t-113-47q-66 0-113 47t-47 113v280Z';
	const LOCK = 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z';

	let { kind = 'opens', begins = '', one, two, three, size, off, wrong, ...props }: { kind?: string; begins?: string; one?: string; two?: string; three?: string; size?: 'small'; off?: boolean; wrong?: string; [prop: string]: any } = $props();
</script>

{#if kind === 'switch'}
	<List {...props}>
		<Switch label="Correo" detail={one} checked />
		<Switch label="Teléfono" detail={two} disabled={off} error={wrong} />
		<Switch label="Sonido" detail={three} />
	</List>
{:else}
	{#if kind === 'says'}
		<List {...props}>
			<ListItem label="Folio" value="A-1042" />
			<ListItem label="Fecha" value="12 de enero" />
			<ListItem label="Pago" value="Tarjeta" />
		</List>
	{:else}
		{#if begins === 'avatar'}
			<List {...props}>
				<ListItem label="Ana Ruiz" detail={one} href="#ana">
					{#snippet start()}<Avatar name="Ana Ruiz" size={size} decorative />{/snippet}
				</ListItem>
				<ListItem label="Luis Mora" detail={two} href="#luis" disabled={off}>
					{#snippet start()}<Avatar name="Luis Mora" size={size} decorative />{/snippet}
				</ListItem>
				<ListItem label="Sara León" detail={three} href="#sara">
					{#snippet start()}<Avatar name="Sara León" size={size} decorative />{/snippet}
				</ListItem>
			</List>
		{:else}
			{#if begins === 'symbol'}
				<List {...props}>
					<ListItem label="Perfil" detail={one} href="#perfil">
						{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PERSON} /></svg>{/snippet}
					</ListItem>
					<ListItem label="Avisos" detail={two} href="#avisos" disabled={off}>
						{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={BELL} /></svg>{/snippet}
					</ListItem>
					<ListItem label="Contraseña" detail={three} href="#clave">
						{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={LOCK} /></svg>{/snippet}
					</ListItem>
				</List>
			{:else}
				<List {...props}>
					<ListItem label="Perfil" detail={one} href="#perfil" />
					<ListItem label="Avisos" detail={two} href="#avisos" disabled={off} error={wrong} />
					<ListItem label="Contraseña" detail={three} href="#clave" />
				</List>
			{/if}
		{/if}
	{/if}
{/if}
