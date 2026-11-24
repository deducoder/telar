<script lang="ts" module>
	export const piece = {
		title: 'Flow screen',
		board: '06 Page',
		states: [
			'Línea alta',
			'Con acción de texto'
		],
		checks: {
			'Línea alta': '.t-flowscreen > .t-flow-top .t-iconbtn[aria-label="Regresar"]',
			'Con acción de texto': '.t-flowscreen[data-line="mid"] > .t-flow-bottom > .t-btn--primary + .t-btn--text'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import FlowScreen from '../../../../components/FlowScreen.svelte';
	const frame = 'position:relative;height:420px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
</script>

<State name="Línea alta"><div style={frame}><FlowScreen line="high">{#snippet back()}<button type="button" class="t-iconbtn" aria-label="Regresar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m313-440 224 224-57 56-320-320 320-320 57 56-224 224h487v80H313Z" /></svg></button>{/snippet}<h1 style="margin:0;font:400 28px/36px var(--font-title)">¿Cómo se llama tu tienda?</h1><div class="t-field"><label class="t-label" for="fs1">Nombre</label><input id="fs1" class="t-input" /></div>{#snippet action()}<button type="button" class="t-btn t-btn--primary t-btn--block">Continuar</button>{/snippet}</FlowScreen></div></State>
<State name="Con acción de texto"><div style={frame}><FlowScreen line="mid"><h1 style="margin:0;font:400 28px/36px var(--font-title)">Agrega tu logo</h1>{#snippet action()}<button type="button" class="t-btn t-btn--primary t-btn--block">Elegir foto</button>{/snippet}{#snippet textAction()}<button type="button" class="t-btn t-btn--text t-btn--block">Ahora no</button>{/snippet}</FlowScreen></div></State>
