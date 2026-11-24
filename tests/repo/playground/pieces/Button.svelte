<script lang="ts" module>
	export const piece = {
		title: 'Button',
		board: '01 Buttons',
		states: [
			'Primary normal',
			'Primary con hover',
			'Primary presionado',
			'Primary con foco',
			'Primary apagado',
			'Primary ocupado',
			'Secondary normal',
			'Secondary con hover',
			'Secondary presionado',
			'Secondary con foco',
			'Secondary apagado',
			'Text normal',
			'Text con hover',
			'Text presionado',
			'Text con foco',
			'Text apagado',
			'Destructive normal',
			'Destructive con hover',
			'Destructive presionado',
			'Destructive con foco',
			'Destructive apagado',
			'Primary en bloque',
			'Pequeño',
			'Con ícono'
		],
		checks: {
			'Primary normal': 'button.t-btn.t-btn--primary:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Primary con hover': 'button.t-btn.t-btn--primary.is-hover',
			'Primary presionado': 'button.t-btn.t-btn--primary.is-active',
			'Primary con foco': 'button.t-btn.t-btn--primary.is-focus',
			'Primary apagado': 'button.t-btn.t-btn--primary:disabled',
			'Primary ocupado': 'button.t-btn--primary.is-busy[aria-busy="true"] .t-spin',
			'Secondary normal': 'button.t-btn.t-btn--secondary:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Secondary con hover': 'button.t-btn.t-btn--secondary.is-hover',
			'Secondary presionado': 'button.t-btn.t-btn--secondary.is-active',
			'Secondary con foco': 'button.t-btn.t-btn--secondary.is-focus',
			'Secondary apagado': 'button.t-btn.t-btn--secondary:disabled',
			'Text normal': 'button.t-btn.t-btn--text:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Text con hover': 'button.t-btn.t-btn--text.is-hover',
			'Text presionado': 'button.t-btn.t-btn--text.is-active',
			'Text con foco': 'button.t-btn.t-btn--text.is-focus',
			'Text apagado': 'button.t-btn.t-btn--text:disabled',
			'Destructive normal': 'button.t-btn.t-btn--destructive:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Destructive con hover': 'button.t-btn.t-btn--destructive.is-hover',
			'Destructive presionado': 'button.t-btn.t-btn--destructive.is-active',
			'Destructive con foco': 'button.t-btn.t-btn--destructive.is-focus',
			'Destructive apagado': 'button.t-btn.t-btn--destructive:disabled',
			'Primary en bloque': 'button.t-btn--block',
			'Pequeño': 'button.t-btn--small',
			'Con ícono': 'button.t-btn--icon .t-ico'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Primary normal"><button type="button" class="t-btn t-btn--primary">Guardar cambios</button></State>
<State name="Primary con hover"><button type="button" class="t-btn t-btn--primary is-hover">Guardar cambios</button></State>
<State name="Primary presionado"><button type="button" class="t-btn t-btn--primary is-active">Guardar cambios</button></State>
<State name="Primary con foco"><button type="button" class="t-btn t-btn--primary is-focus">Guardar cambios</button></State>
<State name="Primary apagado"><button type="button" class="t-btn t-btn--primary" disabled>Guardar cambios</button></State>
<State name="Primary ocupado"><button type="button" class="t-btn t-btn--primary is-busy" aria-busy="true" aria-disabled="true"><span class="t-spin"></span>Guardando</button></State>
<State name="Secondary normal"><button type="button" class="t-btn t-btn--secondary">Guardar cambios</button></State>
<State name="Secondary con hover"><button type="button" class="t-btn t-btn--secondary is-hover">Guardar cambios</button></State>
<State name="Secondary presionado"><button type="button" class="t-btn t-btn--secondary is-active">Guardar cambios</button></State>
<State name="Secondary con foco"><button type="button" class="t-btn t-btn--secondary is-focus">Guardar cambios</button></State>
<State name="Secondary apagado"><button type="button" class="t-btn t-btn--secondary" disabled>Guardar cambios</button></State>
<State name="Text normal"><button type="button" class="t-btn t-btn--text">Guardar cambios</button></State>
<State name="Text con hover"><button type="button" class="t-btn t-btn--text is-hover">Guardar cambios</button></State>
<State name="Text presionado"><button type="button" class="t-btn t-btn--text is-active">Guardar cambios</button></State>
<State name="Text con foco"><button type="button" class="t-btn t-btn--text is-focus">Guardar cambios</button></State>
<State name="Text apagado"><button type="button" class="t-btn t-btn--text" disabled>Guardar cambios</button></State>
<State name="Destructive normal"><button type="button" class="t-btn t-btn--destructive">Guardar cambios</button></State>
<State name="Destructive con hover"><button type="button" class="t-btn t-btn--destructive is-hover">Guardar cambios</button></State>
<State name="Destructive presionado"><button type="button" class="t-btn t-btn--destructive is-active">Guardar cambios</button></State>
<State name="Destructive con foco"><button type="button" class="t-btn t-btn--destructive is-focus">Guardar cambios</button></State>
<State name="Destructive apagado"><button type="button" class="t-btn t-btn--destructive" disabled>Guardar cambios</button></State>
<State name="Primary en bloque"><button type="button" class="t-btn t-btn--primary t-btn--block">Guardar cambios</button></State>
<State name="Pequeño"><button type="button" class="t-btn t-btn--secondary t-btn--small">Ver detalle</button></State>
<State name="Con ícono"><button type="button" class="t-btn t-btn--primary t-btn--icon"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg>Agregar producto</button></State>
