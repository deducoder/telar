<script lang="ts" module>
	export const piece = {
		title: 'Icon button',
		board: '01 Buttons',
		states: [
			'Normal',
			'Con hover',
			'Presionado',
			'Con foco',
			'Apagado',
			'Plain normal',
			'Plain con hover',
			'Plain presionado',
			'Danger normal',
			'Solid normal',
			'Solid con hover',
			'Solid presionado',
			'Float normal',
			'Float con hover'
		],
		checks: {
			'Normal': 'button.t-iconbtn[aria-label]:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Con hover': 'button.t-iconbtn.is-hover',
			'Presionado': 'button.t-iconbtn.is-active',
			'Con foco': 'button.t-iconbtn.is-focus',
			'Apagado': 'button.t-iconbtn:disabled',
			'Plain normal': 'button.t-iconbtn--plain',
			'Plain con hover': 'button.t-iconbtn--plain.is-hover',
			'Plain presionado': 'button.t-iconbtn--plain.is-active',
			'Danger normal': 'button.t-iconbtn--danger',
			'Solid normal': 'button.t-iconbtn--solid',
			'Solid con hover': 'button.t-iconbtn--solid.is-hover',
			'Solid presionado': 'button.t-iconbtn--solid.is-active',
			'Float normal': 'button.t-iconbtn--float',
			'Float con hover': 'button.t-iconbtn--float.is-hover'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Normal"><button type="button" class="t-iconbtn" aria-label="Normal"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Con hover"><button type="button" class="t-iconbtn is-hover" aria-label="Con hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Presionado"><button type="button" class="t-iconbtn is-active" aria-label="Presionado"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Con foco"><button type="button" class="t-iconbtn is-focus" aria-label="Con foco"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Apagado"><button type="button" class="t-iconbtn" aria-label="Apagado" disabled><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Plain normal"><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Plain normal"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Plain con hover"><button type="button" class="t-iconbtn t-iconbtn--plain is-hover" aria-label="Plain con hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Plain presionado"><button type="button" class="t-iconbtn t-iconbtn--plain is-active" aria-label="Plain presionado"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Danger normal"><button type="button" class="t-iconbtn t-iconbtn--danger" aria-label="Danger normal"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z" /></svg></button></State>
<State name="Solid normal"><button type="button" class="t-iconbtn t-iconbtn--solid" aria-label="Solid normal"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Solid con hover"><button type="button" class="t-iconbtn t-iconbtn--solid is-hover" aria-label="Solid con hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Solid presionado"><button type="button" class="t-iconbtn t-iconbtn--solid is-active" aria-label="Solid presionado"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Float normal"><button type="button" class="t-iconbtn t-iconbtn--float" aria-label="Float normal"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Float con hover"><button type="button" class="t-iconbtn t-iconbtn--float is-hover" aria-label="Float con hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
