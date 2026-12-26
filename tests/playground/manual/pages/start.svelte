<script module lang="ts">
	export const page = { title: 'Start', group: 'Start', order: 0 };
</script>

<script lang="ts">
	import pkg from '../../../../package.json';
	import { installCommand } from '../install';
	import Releases from '../Releases.svelte';
</script>

<p class="lead">Telar es un sistema de diseño hecho en Chiapas, pensado para que usar una app se sienta tan sencillo como abrir un cuaderno que ya conoces.</p>

<h2>Origin</h2>
<p>Un telar empieza con hilos tensos que no se mueven: la urdimbre. En la tela terminada casi no se ven, pero sostienen todo lo que se teje encima.</p>
<p>Telar hace ese trabajo en nuestras pantallas. Pone debajo los mismos colores, las mismas letras y las mismas piezas, siempre en su lugar, para que cada app teja encima lo suyo sin empezar de cero.</p>
<p>Así, quien abre una pantalla por primera vez ya sabe dónde mirar y qué tocar. Esa es la idea: que se sienta tranquilo, ordenado y de confianza, también para quien casi no usa el teléfono. Por eso Telar prefiere lo que la gente ya conoce a lo que sorprende, y lo claro al adorno.</p>

<h2>Purpose</h2>
<p>
	Cada producto resolvía su interfaz por su cuenta, y corregir una pieza inconsistente costaba sesiones de diseño, rediseño y programación. Telar reúne las piezas y reglas ya decididas para empezar un producto o una pantalla con el diseño resuelto, sin rediseñar ni reprogramar lo que ya funcionó.
</p>

<h2>Install</h2>
<p>Telar se instala desde npm, con el nombre <code>@deducoder/telar</code>.</p>
<pre><code>{installCommand(pkg.version)}</code></pre>

<h2>Use</h2>
<p>Carga los dos archivos una vez, en este orden, porque <code>telar.css</code> usa las variables de <code>tokens.css</code>:</p>
<pre><code>@import "@deducoder/telar/tokens.css";
@import "@deducoder/telar/telar.css";</code></pre>
<p>Los componentes se importan uno por uno, por ejemplo <code>import OptionGroup from '@deducoder/telar/components/OptionGroup.svelte'</code>. Los fundamentos y los componentes están en el menú.</p>

<h2>What’s new</h2>
<Releases />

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
