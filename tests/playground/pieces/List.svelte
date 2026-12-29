<script lang="ts" module>
	export const piece = {
		title: 'List',
		board: '04 Lists',
		states: ['Default', 'With title', 'Plain', 'Hover', 'Pressed', 'Focus', 'Disabled', 'Data', 'Switches', 'Symbol', 'Avatar', 'Value and badge', 'Loose select', 'With error', 'With a button', 'Popover', 'Long text'],
		checks: {
			'Default': 'ul.t-list-rows.t-group > li > a.t-dl-row > .t-ico:last-child',
			'With title': 'h3.t-list-title + ul',
			'Plain': '.t-list-rows--plain:not(.t-group) > li',
			'Hover': 'li > a.t-dl-row.is-hover',
			'Pressed': 'li > a.t-dl-row.is-active',
			'Focus': 'li > a.t-dl-row.is-focus',
			'Disabled': 'li > a.t-dl-row.is-off[aria-disabled="true"]:not([href])',
			'Data': 'li > div.t-dl-row > .t-list-value',
			'Switches': 'li > label.t-line > input.t-switch',
			'Symbol': '.t-list-start > .t-ico',
			'Avatar': '.t-list-start > .t-avatar',
			'Value and badge': '.t-list-text + .t-badge',
			'Loose select': 'div.t-dl-row > .t-select--compact',
			'With error': '.t-line-error.is-on > span > .t-ico',
			'With a button': 'div.t-dl-row > button.t-iconbtn',
			'Popover': 'li > button.t-dl-row[aria-haspopup="dialog"]',
			'Long text': '.t-list-text > small'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Avatar from '../../../components/Avatar/Avatar.svelte';
	import Badge from '../../../components/Badge/Badge.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import List from '../../../components/List/List.svelte';
	import ListItem from '../../../components/ListItem/ListItem.svelte';
	import Popover from '../../../components/Popover/Popover.svelte';
	import Select from '../../../components/Select/Select.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	const PERSON = 'M367-527q-47-47-47-113t47-113q47-47 113-47t113 47q47 47 47 113t-47 113q-47 47-113 47t-113-47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Zm80-80h480v-32q0-11-5.5-20T700-306q-54-27-109-40.5T480-360q-56 0-111 13.5T260-306q-9 5-14.5 14t-5.5 20v32Zm296.5-343.5Q560-607 560-640t-23.5-56.5Q513-720 480-720t-56.5 23.5Q400-673 400-640t23.5 56.5Q447-560 480-560t56.5-23.5ZM480-640Zm0 400Z';
	const CLOSE = 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z';
	const GO = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	const often = [{ value: 'day', label: 'Cada día' }, { value: 'week', label: 'Cada semana' }];

	/** The row in the middle held in a state of the pointer or the keyboard. */
	const held = (name: string) => (place: HTMLElement) => place.querySelectorAll('a')[1].classList.add(name);
</script>

{#snippet rows()}
	<ListItem label="Perfil" href="#perfil" />
	<ListItem label="Avisos" href="#avisos" />
	<ListItem label="Contraseña" href="#clave" />
{/snippet}

<State name="Default"><List label="Cuenta">{@render rows()}</List></State>
<State name="With title"><List title="Mi espacio"><ListItem label="Perfil" detail="Nombre y foto" href="#perfil" /><ListItem label="Avisos" detail="Correo y teléfono" href="#avisos" /></List></State>
<State name="Plain"><List label="Cuenta" plain>{@render rows()}</List></State>
<State name="Hover"><div {@attach held('is-hover')}><List label="Cuenta">{@render rows()}</List></div></State>
<State name="Pressed"><div {@attach held('is-active')}><List label="Cuenta">{@render rows()}</List></div></State>
<State name="Focus"><div {@attach held('is-focus')}><List label="Cuenta">{@render rows()}</List></div></State>
<State name="Disabled"><List label="Cuenta"><ListItem label="Perfil" href="#perfil" /><ListItem label="Avisos" detail="Correo y teléfono" href="#avisos" disabled /></List></State>
<State name="Data"><List label="Pedido"><ListItem label="Folio" value="A-1042" /><ListItem label="Fecha" value="12 de enero" /><ListItem label="Pago" detail="Al recibirlo" value="Tarjeta" /></List></State>
<State name="Switches"><List label="Avisos"><Switch label="Correo" detail="Un resumen al día" checked /><Switch label="Sonido" /><Switch label="Teléfono" disabled /></List></State>
<State name="Symbol"><List label="Cuenta">{#each ['Perfil', 'Datos'] as label (label)}<ListItem {label} href="#perfil">{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={PERSON} /></svg>{/snippet}</ListItem>{/each}</List></State>
<State name="Avatar"><List label="Equipo">{#each [['Ana Ruiz', 'Diseño'], ['Luis Mora', 'Ventas']] as [label, detail] (label)}<ListItem {label} {detail} href="#equipo">{#snippet start()}<Avatar name={label} decorative />{/snippet}</ListItem>{/each}</List></State>
<State name="Value and badge"><List label="Ajustes"><ListItem label="Idioma" value="Español" href="#idioma" /><ListItem label="Pedido 104" detail="Hoy, 10:20" href="#pedido">{#snippet end()}<Badge status="done" label="Entregado" compact />{/snippet}</ListItem></List></State>
<State name="Loose select"><List label="Avisos"><ListItem label="Resumen" detail="Llega a tu correo">{#snippet end()}<Select compact label="Resumen" options={often} value="week" />{/snippet}</ListItem><Switch label="Sonido" checked /></List></State>
<State name="With error"><List label="Avisos"><ListItem label="Resumen" detail="Llega a tu correo" error="No se guardó. Prueba otra vez.">{#snippet end()}<Select compact label="Resumen" options={often} value="week" error="No se guardó. Prueba otra vez." />{/snippet}</ListItem><Switch label="Sonido" checked /></List></State>
<State name="With a button"><List label="Participan">{#each ['Ana Ruiz', 'Luis Mora'] as label (label)}<ListItem {label}>{#snippet end()}<IconButton label="Quitar a {label}" variant="text"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOSE} /></svg></IconButton>{/snippet}</ListItem>{/each}</List></State>
<State name="Popover"><List label="Pedido"><ListItem label="Folio" value="A-1042" /><Popover label="Desglose del total" triggerClass="t-dl-row">{#snippet trigger()}Total<span class="v">$540</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={GO} /></svg>{/snippet}<p>Incluye el envío.</p></Popover></List></State>
<State name="Long text"><List label="Archivos"><ListItem label="Un nombre tan largo que no cabe en un renglón y baja al siguiente" detail="contrato_final_revisado_con_todos_los_cambios_de_enero_version_definitiva.pdf" href="#archivo" /><ListItem label="Otro" href="#otro" /></List></State>
