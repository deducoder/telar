<script lang="ts" module>
	export const piece = {
		title: 'Row',
		board: '04 Lists',
		states: [
			'Default',
			'With action',
			'With menu',
			'With badge',
			'With link',
			'With link, hover',
			'With link, pressed',
			'Locked',
			'Stacked'
		],
		checks: {
			'Default': '.t-row > .ph + span > small',
			'With action': '.t-row > .t-iconbtn[aria-label="Editar"]',
			'With menu': '.t-row--open > .t-row-open > small',
			'With badge': '.t-row > .t-badge--success',
			'With link': 'a.t-row > .t-ico',
			'With link, hover': 'a.t-row.is-hover',
			'With link, pressed': 'a.t-row.is-active',
			'Locked': 'a.t-row--locked > .t-lock',
			'Stacked': '.t-stack > .t-row + .t-row'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import ActionSheet from '../../../../components/ActionSheet/ActionSheet.svelte';

	const OPTIONS = 'M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z';
</script>

<State name="Default"><div class="t-row"><span class="ph t-img"></span><span>Elemento uno<small>Detalle breve</small></span></div></State>
<State name="With action"><div class="t-row"><span>Elemento dos<small>Detalle breve</small></span><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Editar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-200h57l391-391-57-57-391 391v57Zm-80 80v-170l528-527q12-11 26.5-17t30.5-6q16 0 31 6t26 18l55 56q12 11 17.5 26t5.5 30q0 16-5.5 30.5T817-647L290-120H120Zm640-584-56-56 56 56Zm-141 85-28-29 57 57-29-28Z" /></svg></button></div></State>
<State name="With menu"><div class="t-row t-row--open"><button type="button" class="t-row-open">Elemento tres<small>Detalle breve</small></button><ActionSheet actions={[{ value: 'duplicate', label: 'Duplicar' }, { value: 'share', label: 'Compartir' }, { value: 'hide', label: 'Ocultar' }, { value: 'delete', label: 'Eliminar', danger: true }]} title="Elemento tres" closeLabel="Cerrar" label="Opciones de Elemento tres" triggerClass="t-iconbtn t-iconbtn--plain">{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={OPTIONS} /></svg>{/snippet}</ActionSheet></div></State>
<State name="With badge"><div class="t-row"><span>Solicitud 7F3K</span><span class="t-badge t-badge--success">Aprobada</span></div></State>
<State name="With link"><a class="t-row" href="#perfil"><span>Mi perfil<small>Nombre, correo y teléfono</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></State>
<State name="With link, hover"><a class="t-row is-hover" href="#perfil"><span>Mi perfil<small>Nombre, correo y teléfono</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></State>
<State name="With link, pressed"><a class="t-row is-active" href="#perfil"><span>Mi perfil<small>Nombre, correo y teléfono</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></State>
<State name="Locked"><a class="t-row t-row--locked" href="#plan"><div class="t-lock"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z" /></svg></div><span>Más elementos<small>Disponible con Plus</small></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a></State>
<State name="Stacked"><div class="t-stack" style="width:100%"><div class="t-row"><span>Elemento uno<small>Detalle breve</small></span></div><div class="t-row"><span>Elemento dos<small>Detalle breve</small></span></div><div class="t-row"><span>Elemento tres<small>Detalle breve</small></span></div></div></State>
