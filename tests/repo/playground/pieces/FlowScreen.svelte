<script lang="ts" module>
	export const piece = {
		title: 'Flow screen',
		board: '15b Screen flows',
		states: [
			'High line',
			'With text action',
			'Title and subtitle',
			'Title and notice'
		],
		checks: {
			'High line': '.t-flowscreen > .t-flow-top .t-iconbtn[aria-label="Regresar"]',
			'With text action': '.t-flowscreen[data-line="mid"] > .t-flow-bottom > .t-btn--primary + .t-btn--text',
			'Title and subtitle': '.t-flowscreen > .t-flow-content > .t-flow-head:first-child > h1 + p',
			'Title and notice': '.t-flowscreen > .t-flow-content > .t-flow-head:first-child > h1 + .t-flow-notice > .t-notice--warning[role="status"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import FlowScreen from '../../../../components/FlowScreen/FlowScreen.svelte';
	const frame = 'position:relative;height:667px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
</script>

<State name="High line"><div class="phone" style={frame}><FlowScreen line="high">{#snippet back()}<button type="button" class="t-iconbtn" aria-label="Regresar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z" /></svg></button>{/snippet}<h1 style="margin:0;font:400 28px/36px var(--font-title)">¿Cómo se llama?</h1><div class="t-field"><label class="t-label" for="fs1">Nombre</label><input id="fs1" class="t-input" /></div>{#snippet action()}<button type="button" class="t-btn t-btn--primary t-btn--block">Continuar</button>{/snippet}</FlowScreen></div></State>
<State name="With text action"><div class="phone" style={frame}><FlowScreen line="mid"><h1 style="margin:0;font:400 28px/36px var(--font-title)">Agrega una foto</h1>{#snippet action()}<button type="button" class="t-btn t-btn--primary t-btn--block">Elegir foto</button>{/snippet}{#snippet textAction()}<button type="button" class="t-btn t-btn--text t-btn--block">Ahora no</button>{/snippet}</FlowScreen></div></State>
<State name="Title and subtitle"><div class="phone" style={frame}><FlowScreen title="Entra a tu cuenta" subtitle="Entra para seguir donde te quedaste."><div class="t-field"><label class="t-label" for="fs2">Correo</label><input id="fs2" class="t-input" type="email" /></div>{#snippet action()}<button type="button" class="t-btn t-btn--primary t-btn--block">Entrar</button>{/snippet}</FlowScreen></div></State>
<State name="Title and notice"><div class="phone" style={frame}><FlowScreen title="Entra a tu cuenta">{#snippet notice()}<div class="t-notice t-notice--warning" role="status"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m40-120 440-760 440 760H40Zm138-80h604L480-720 178-200Zm330.5-51.5Q520-263 520-280t-11.5-28.5Q497-320 480-320t-28.5 11.5Q440-297 440-280t11.5 28.5Q463-240 480-240t28.5-11.5ZM440-360h80v-200h-80v200Zm40-100Z" /></svg><div><b>Tu sesión se cerró</b>Entra otra vez para seguir.</div></div>{/snippet}<div class="t-field"><label class="t-label" for="fs3">Correo</label><input id="fs3" class="t-input" type="email" /></div>{#snippet action()}<button type="button" class="t-btn t-btn--primary t-btn--block">Entrar</button>{/snippet}</FlowScreen></div></State>

<!-- A frame of the height of the smallest phone: the screen fills it, as it fills the screen of the phone -->
<style>
	.phone > :global(.t-flowscreen) {
		min-height: 100%;
	}
</style>
