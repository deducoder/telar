<script lang="ts" module>
	export const piece = {
		title: 'Button',
		board: '01 Buttons',
		states: [
			'Primary default',
			'Primary hover',
			'Primary pressed',
			'Primary focus',
			'Primary disabled',
			'Primary busy',
			'Tonal default',
			'Tonal hover',
			'Tonal pressed',
			'Tonal focus',
			'Tonal disabled',
			'Secondary default',
			'Secondary hover',
			'Secondary pressed',
			'Secondary focus',
			'Secondary disabled',
			'Text default',
			'Text hover',
			'Text pressed',
			'Text focus',
			'Text disabled',
			'Destructive default',
			'Destructive hover',
			'Destructive pressed',
			'Destructive focus',
			'Destructive disabled',
			'Primary block',
			'Disabled with its reason',
			'Small',
			'Small busy',
			'With icon',
			'Text aligned',
			'Text centered',
			'Hierarchies'
		],
		checks: {
			'Primary default': 'button.t-btn.t-btn--primary:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Primary hover': 'button.t-btn.t-btn--primary.is-hover',
			'Primary pressed': 'button.t-btn.t-btn--primary.is-active',
			'Primary focus': 'button.t-btn.t-btn--primary.is-focus',
			'Primary disabled': 'button.t-btn.t-btn--primary:disabled',
			'Primary busy': 'button.t-btn--primary.is-busy[aria-busy="true"] .t-spin',
			'Tonal default': 'button.t-btn.t-btn--tonal:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Tonal hover': 'button.t-btn.t-btn--tonal.is-hover',
			'Tonal pressed': 'button.t-btn.t-btn--tonal.is-active',
			'Tonal focus': 'button.t-btn.t-btn--tonal.is-focus',
			'Tonal disabled': 'button.t-btn.t-btn--tonal:disabled',
			'Secondary default': 'button.t-btn.t-btn--secondary:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Secondary hover': 'button.t-btn.t-btn--secondary.is-hover',
			'Secondary pressed': 'button.t-btn.t-btn--secondary.is-active',
			'Secondary focus': 'button.t-btn.t-btn--secondary.is-focus',
			'Secondary disabled': 'button.t-btn.t-btn--secondary:disabled',
			'Text default': 'button.t-btn.t-btn--text:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Text hover': 'button.t-btn.t-btn--text.is-hover',
			'Text pressed': 'button.t-btn.t-btn--text.is-active',
			'Text focus': 'button.t-btn.t-btn--text.is-focus',
			'Text disabled': 'button.t-btn.t-btn--text:disabled',
			'Destructive default': 'button.t-btn.t-btn--destructive:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Destructive hover': 'button.t-btn.t-btn--destructive.is-hover',
			'Destructive pressed': 'button.t-btn.t-btn--destructive.is-active',
			'Destructive focus': 'button.t-btn.t-btn--destructive.is-focus',
			'Destructive disabled': 'button.t-btn.t-btn--destructive:disabled',
			'Primary block': 'button.t-btn--block',
			'Disabled with its reason': '.t-btn-reason > button.t-btn--block:disabled[aria-describedby] + .t-help',
			'Small': 'button.t-btn--small',
			'Small busy': 'button.t-btn--small.is-busy[aria-busy="true"] .t-spin',
			'With icon': 'button.t-btn--icon .t-ico',
			'Text aligned': 'button.t-btn--text.t-btn--flush',
			'Text centered': 'button.t-btn--text.t-btn--center',
			'Hierarchies': '[data-hierarchy="tertiary"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Button from '../../../components/Button/Button.svelte';
	// The four hierarchies in order, each with the class that draws it
	const HIERARCHIES = { primary: 't-btn--primary', tonal: 't-btn--tonal', secondary: 't-btn--secondary', tertiary: 't-btn--text' };
</script>

<State name="Primary default"><button type="button" class="t-btn t-btn--primary">Guardar cambios</button></State>
<State name="Primary hover"><button type="button" class="t-btn t-btn--primary is-hover">Guardar cambios</button></State>
<State name="Primary pressed"><button type="button" class="t-btn t-btn--primary is-active">Guardar cambios</button></State>
<State name="Primary focus"><button type="button" class="t-btn t-btn--primary is-focus">Guardar cambios</button></State>
<State name="Primary disabled"><button type="button" class="t-btn t-btn--primary" disabled>Guardar cambios</button></State>
<State name="Primary busy"><button type="button" class="t-btn t-btn--primary is-busy" aria-busy="true" aria-disabled="true"><span class="t-spin" aria-hidden="true"></span>Guardando</button></State>
<State name="Tonal default"><button type="button" class="t-btn t-btn--tonal">Guardar cambios</button></State>
<State name="Tonal hover"><button type="button" class="t-btn t-btn--tonal is-hover">Guardar cambios</button></State>
<State name="Tonal pressed"><button type="button" class="t-btn t-btn--tonal is-active">Guardar cambios</button></State>
<State name="Tonal focus"><button type="button" class="t-btn t-btn--tonal is-focus">Guardar cambios</button></State>
<State name="Tonal disabled"><button type="button" class="t-btn t-btn--tonal" disabled>Guardar cambios</button></State>
<State name="Secondary default"><button type="button" class="t-btn t-btn--secondary">Guardar cambios</button></State>
<State name="Secondary hover"><button type="button" class="t-btn t-btn--secondary is-hover">Guardar cambios</button></State>
<State name="Secondary pressed"><button type="button" class="t-btn t-btn--secondary is-active">Guardar cambios</button></State>
<State name="Secondary focus"><button type="button" class="t-btn t-btn--secondary is-focus">Guardar cambios</button></State>
<State name="Secondary disabled"><button type="button" class="t-btn t-btn--secondary" disabled>Guardar cambios</button></State>
<State name="Text default"><button type="button" class="t-btn t-btn--text">Guardar cambios</button></State>
<State name="Text hover"><button type="button" class="t-btn t-btn--text is-hover">Guardar cambios</button></State>
<State name="Text pressed"><button type="button" class="t-btn t-btn--text is-active">Guardar cambios</button></State>
<State name="Text focus"><button type="button" class="t-btn t-btn--text is-focus">Guardar cambios</button></State>
<State name="Text disabled"><button type="button" class="t-btn t-btn--text" disabled>Guardar cambios</button></State>
<State name="Destructive default"><button type="button" class="t-btn t-btn--destructive">Guardar cambios</button></State>
<State name="Destructive hover"><button type="button" class="t-btn t-btn--destructive is-hover">Guardar cambios</button></State>
<State name="Destructive pressed"><button type="button" class="t-btn t-btn--destructive is-active">Guardar cambios</button></State>
<State name="Destructive focus"><button type="button" class="t-btn t-btn--destructive is-focus">Guardar cambios</button></State>
<State name="Destructive disabled"><button type="button" class="t-btn t-btn--destructive" disabled>Guardar cambios</button></State>
<State name="Primary block"><button type="button" class="t-btn t-btn--primary t-btn--block">Guardar cambios</button></State>
<State name="Disabled with its reason"><Button block disabled disabledReason="Agrega una foto y un precio para poder publicarlo.">Publicar</Button></State>
<State name="Small"><button type="button" class="t-btn t-btn--secondary t-btn--small">Ver detalle</button></State>
<State name="Small busy"><button type="button" class="t-btn t-btn--primary t-btn--small is-busy" aria-busy="true" aria-disabled="true"><span class="t-spin" aria-hidden="true"></span>Aceptando</button></State>
<State name="With icon"><button type="button" class="t-btn t-btn--primary t-btn--icon"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg>Agregar elemento</button></State>
<State name="Text aligned"><div><p style="margin:0;font:400 16px/24px var(--font-text)">Calle Uno 210, Centro</p><button type="button" class="t-btn t-btn--text t-btn--flush">Quitar</button></div></State>
<State name="Text centered"><div style="width:100%"><p style="margin:0;font:400 16px/24px var(--font-text)">Pan suave con costra de vainilla.</p><button type="button" class="t-btn t-btn--text t-btn--center">Preguntar</button></div></State>
<State name="Hierarchies">
	<div style="display:flex;flex-direction:column;gap:12px">
		{#each Object.entries(HIERARCHIES) as [name, modifier] (name)}
			{@const label = name[0].toUpperCase() + name.slice(1)}
			<div data-hierarchy={name} style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
				<button type="button" class="t-btn {modifier}">Guardar</button>
				<button type="button" class="t-btn {modifier} t-btn--small">Guardar</button>
				<button type="button" class="t-btn {modifier}" disabled>Guardar</button>
				<span class="t-help">{label}</span>
			</div>
		{/each}
	</div>
</State>
