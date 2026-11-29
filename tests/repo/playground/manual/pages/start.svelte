<script module lang="ts">
	export const page = { title: 'Start', group: 'Start', order: 0 };
</script>

<script lang="ts">
	import pkg from '../../../../../package.json';
	import { installCommand } from '../install';
</script>

<p class="lead">Telar es un sistema de diseño hecho en San Cristóbal de las Casas, Chiapas: tokens y estilos que cada producto consume por tag de Git, en modo claro y oscuro.</p>

<h2>Origin</h2>
<p>Sus principios se abstraen del telar de cintura y de la traza de San Cristóbal de las Casas. Se toma el método, no la forma: ningún motivo, figura ni color de las comunidades entra en Telar.</p>

<h2>Purpose</h2>
<p>
	Cada producto resolvía su interfaz por su cuenta, y corregir una pieza inconsistente costaba sesiones de diseño, rediseño y programación. Telar reúne las piezas y reglas ya decididas para empezar un producto o una pantalla con el diseño resuelto, sin rediseñar ni reprogramar lo que ya funcionó.
</p>

<h2>Install</h2>
<p>Telar se instala por tag de Git, no por npm. Cada versión es un tag <code>vX.Y.Z</code> del repositorio <code>deducoder/telar</code>.</p>
<pre><code>{installCommand(pkg.version)}</code></pre>

<h2>Use</h2>
<p>Carga los dos archivos una vez, en este orden, porque <code>telar.css</code> usa las variables de <code>tokens.css</code>:</p>
<pre><code>@import "telar/tokens.css";
@import "telar/telar.css";</code></pre>
<p>Los componentes se importan uno por uno, por ejemplo <code>import OptionGroup from 'telar/components/OptionGroup.svelte'</code>. Los fundamentos y los componentes están en el menú.</p>

<style>
	.lead {
		font: 400 18px/28px var(--font-title);
		color: var(--text-muted);
	}
	h2 {
		margin: 32px 0 8px;
		font: 400 26px/34px var(--font-title);
	}
	p {
		margin: 0 0 16px;
		max-width: 720px;
	}
	pre {
		margin: 0 0 16px;
		padding: 16px 20px;
		overflow-x: auto;
		border-radius: 16px;
		background: var(--surface-alt);
		font: 400 13px/22px var(--font-mono);
	}
	code {
		font-family: var(--font-mono);
	}
</style>
