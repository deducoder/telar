<script lang="ts">
	import Select from '../../../../../components/Select/Select.svelte';
	import Switch from '../../../../../components/Switch/Switch.svelte';

	const MAIL = 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z';
	const SMS = 'M320-520q17 0 28.5-11.5T360-560q0-17-11.5-28.5T320-600q-17 0-28.5 11.5T280-560q0 17 11.5 28.5T320-520Zm160 0q17 0 28.5-11.5T520-560q0-17-11.5-28.5T480-600q-17 0-28.5 11.5T440-560q0 17 11.5 28.5T480-520Zm160 0q17 0 28.5-11.5T680-560q0-17-11.5-28.5T640-600q-17 0-28.5 11.5T600-560q0 17 11.5 28.5T640-520ZM80-80v-720q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H240L80-80Zm126-240h594v-480H160v525l46-45Zm-46 0v-480 480Z';
	const CALL = 'M798-120q-125 0-247-54.5T329-329Q229-429 174.5-551T120-798q0-18 12-30t30-12h162q14 0 25 9.5t13 22.5l26 140q2 16-1 27t-11 19l-97 98q20 37 47.5 71.5T387-386q31 31 65 57.5t72 48.5l94-94q9-9 23.5-13.5T670-390l138 28q14 4 23 14.5t9 23.5v162q0 18-12 30t-30 12ZM241-600l66-66-17-94h-89q5 41 14 81t26 79Zm358 358q39 17 79.5 27t81.5 13v-88l-94-19-67 67ZM241-600Zm358 358Z';
	const WEB = 'M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm0-80h420v-140H160v140Zm500 0h140v-360H660v360ZM160-460h420v-140H160v140Z';
	const BELL = 'M160-200v-80h80v-280q0-83 50-147.5T420-792v-28q0-25 17.5-42.5T480-880q25 0 42.5 17.5T540-820v28q80 20 130 84.5T720-560v280h80v80H160Zm320-300Zm0 420q-33 0-56.5-23.5T400-160h160q0 33-23.5 56.5T480-80ZM320-280h320v-280q0-66-47-113t-113-47q-66 0-113 47t-47 113v280Z';

	const PHONE = 'En tu teléfono';
	const DESK = 'En tu computadora';

	const ways = [
		{ value: 'notice', label: 'Notificación', detail: 'Sale en la pantalla.', icon: BELL, group: PHONE },
		{ value: 'text', label: 'Mensaje de texto', detail: 'Llega aunque no tengas internet.', icon: SMS, group: PHONE },
		{ value: 'call', label: 'Llamada', detail: 'Primero agrega tu teléfono.', icon: CALL, group: PHONE, disabled: true },
		{ value: 'mail', label: 'Correo', detail: 'Uno por cada aviso.', icon: MAIL, group: DESK },
		{ value: 'page', label: 'En la página', detail: 'Solo lo ves al entrar.', icon: WEB, group: DESK }
	];

	let value = $state<string | null>('mail');
	let form = $state<string | null>('field');
	let align = $state<string | null>('auto');
	let icon = $state<string | null>('none');
	let says = $state<string | null>('nothing');
	let detail = $state(false);
	let off = $state(false);
	let groups = $state(false);
	let optional = $state(false);
	let disabled = $state(false);

	const options = $derived(
		ways.map((one) => ({
			value: one.value,
			label: one.label,
			detail: detail || (off && one.disabled) ? one.detail : undefined,
			icon: icon === 'options' ? one.icon : undefined,
			group: groups ? one.group : undefined,
			disabled: off && one.disabled
		}))
	);
	const loose = $derived(form === 'loose');
</script>

<div style="display:flex;flex-direction:column;gap:24px">
	<div data-try style="min-height:108px;display:flex;align-items:center;justify-content:center">
		<div style:width={loose ? 'auto' : '100%'} style="min-width:0;max-width:360px">
			<Select
				label="Avisarme por"
				compact={loose}
				align={align === 'auto' ? undefined : (align as 'start' | 'center' | 'end')}
				icon={icon === 'own' ? BELL : undefined}
				help="Puedes cambiarlo después."
				optional={optional ? 'opcional' : undefined}
				error={says === 'error' ? 'No se guardó. Elige otra vez.' : undefined}
				submitted={says === 'error'}
				checking={says === 'checking' ? 'Guardando…' : undefined}
				success={says === 'success' ? 'Te mandamos uno de prueba.' : undefined}
				{disabled}
				{options}
				bind:value
			/>
		</div>
	</div>
	<div class="t-group">
		<div class="t-line"><span>Forma</span><Select compact label="Forma" options={[{ value: 'field', label: 'Campo' }, { value: 'loose', label: 'Suelta' }]} bind:value={form} /></div>
		<div class="t-line"><span>La lista</span><Select compact label="La lista" disabled={!loose} options={[{ value: 'auto', label: 'Automática' }, { value: 'start', label: 'Al inicio' }, { value: 'center', label: 'Al centro' }, { value: 'end', label: 'Al final' }]} bind:value={align} /></div>
		<div class="t-line"><span>Ícono</span><Select compact label="Ícono" options={[{ value: 'none', label: 'Ninguno' }, { value: 'own', label: 'Propio' }, { value: 'options', label: 'En cada opción' }]} bind:value={icon} /></div>
		<div class="t-line"><span>Respuesta</span><Select compact label="Respuesta" options={[{ value: 'nothing', label: 'Ninguna' }, { value: 'error', label: 'Error' }, { value: 'checking', label: 'Revisando' }, { value: 'success', label: 'Correcto' }]} bind:value={says} /></div>
		<Switch label="Segunda línea" bind:checked={detail} />
		<Switch label="Una deshabilitada" bind:checked={off} />
		<Switch label="Grupos" bind:checked={groups} />
		<Switch label="Opcional" bind:checked={optional} />
		<Switch label="Desactivado" bind:checked={disabled} />
	</div>
</div>
