<script lang="ts" module>
	export const piece = {
		title: 'Icon button',
		board: '01 Buttons',
		states: [
			'Default',
			'Hover',
			'Pressed',
			'Focus',
			'Disabled',
			'Secondary default',
			'Secondary hover',
			'Secondary pressed',
			'Large',
			'Plain default',
			'Plain hover',
			'Plain pressed',
			'Danger default',
			'Solid default',
			'Solid hover',
			'Solid pressed',
			'Float default',
			'Float hover',
			'Hierarchies'
		],
		checks: {
			'Default': 'button.t-iconbtn[aria-label]:not(.is-hover):not(.is-active):not(.is-focus):not(:disabled)',
			'Hover': 'button.t-iconbtn.is-hover',
			'Pressed': 'button.t-iconbtn.is-active',
			'Focus': 'button.t-iconbtn.is-focus',
			'Disabled': 'button.t-iconbtn:disabled',
			'Secondary default': 'button.t-iconbtn--secondary:not(.is-hover):not(.is-active)',
			'Secondary hover': 'button.t-iconbtn--secondary.is-hover',
			'Secondary pressed': 'button.t-iconbtn--secondary.is-active',
			'Large': 'button.t-iconbtn--primary.t-iconbtn--large',
			'Plain default': 'button.t-iconbtn--plain',
			'Plain hover': 'button.t-iconbtn--plain.is-hover',
			'Plain pressed': 'button.t-iconbtn--plain.is-active',
			'Danger default': 'button.t-iconbtn--danger',
			'Solid default': 'button.t-iconbtn--solid',
			'Solid hover': 'button.t-iconbtn--solid.is-hover',
			'Solid pressed': 'button.t-iconbtn--solid.is-active',
			'Float default': 'button.t-iconbtn--float',
			'Float hover': 'button.t-iconbtn--float.is-hover',
			'Hierarchies': '[data-hierarchy="tertiary"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	// The four hierarchies in order, each with the class that draws it
	const HIERARCHIES = { primary: 't-iconbtn--primary', tonal: '', secondary: 't-iconbtn--secondary', tertiary: 't-iconbtn--plain' };
</script>

<State name="Default"><button type="button" class="t-iconbtn" aria-label="Default"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Hover"><button type="button" class="t-iconbtn is-hover" aria-label="Hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Pressed"><button type="button" class="t-iconbtn is-active" aria-label="Pressed"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Focus"><button type="button" class="t-iconbtn is-focus" aria-label="Focus"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Disabled"><button type="button" class="t-iconbtn" aria-label="Disabled" disabled><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Secondary default"><button type="button" class="t-iconbtn t-iconbtn--secondary" aria-label="Secondary default"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Secondary hover"><button type="button" class="t-iconbtn t-iconbtn--secondary is-hover" aria-label="Secondary hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Secondary pressed"><button type="button" class="t-iconbtn t-iconbtn--secondary is-active" aria-label="Secondary pressed"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Large"><button type="button" class="t-iconbtn t-iconbtn--primary t-iconbtn--large" aria-label="Large"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Plain default"><button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Plain default"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Plain hover"><button type="button" class="t-iconbtn t-iconbtn--plain is-hover" aria-label="Plain hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Plain pressed"><button type="button" class="t-iconbtn t-iconbtn--plain is-active" aria-label="Plain pressed"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Danger default"><button type="button" class="t-iconbtn t-iconbtn--danger" aria-label="Danger default"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360Z" /></svg></button></State>
<State name="Solid default"><button type="button" class="t-iconbtn t-iconbtn--solid" aria-label="Solid default"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Solid hover"><button type="button" class="t-iconbtn t-iconbtn--solid is-hover" aria-label="Solid hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Solid pressed"><button type="button" class="t-iconbtn t-iconbtn--solid is-active" aria-label="Solid pressed"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Float default"><button type="button" class="t-iconbtn t-iconbtn--float" aria-label="Float default"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Float hover"><button type="button" class="t-iconbtn t-iconbtn--float is-hover" aria-label="Float hover"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></State>
<State name="Hierarchies">
	<div style="display:flex;flex-direction:column;gap:12px">
		{#each Object.entries(HIERARCHIES) as [name, modifier] (name)}
			{@const label = name[0].toUpperCase() + name.slice(1)}
			<div data-hierarchy={name} style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
				<button type="button" class="t-iconbtn {modifier}" aria-label={label}><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
				<button type="button" class="t-iconbtn {modifier} t-iconbtn--large" aria-label="{label} grande"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
				<button type="button" class="t-iconbtn {modifier}" aria-label="{label} desactivado" disabled><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
				<span class="t-help">{label}</span>
			</div>
		{/each}
	</div>
</State>
