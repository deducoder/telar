<script lang="ts">
	import FlowScreen from '../../../components/FlowScreen/FlowScreen.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import SheetTaskHead from './SheetTaskHead.svelte';
	import TabBar from '../../../components/TabBar/TabBar.svelte';
	import TabScreen from '../../../components/TabScreen/TabScreen.svelte';
	import { baseSet } from '../../playground/manual/icons/icons';
	import { STATUS_SYMBOLS, type Status } from '../../../components/shared/status';

	// A screen of a phone as the manual shows it, in an iframe of the size of the device: `screen` says which of the screens of the
	// canvas it is (15 Screens and order, 15b Screen flows). Each is built with the pieces and the classes of Telar.
	let { theme = 'light', screen = 'notices' }: { theme?: string; screen?: string } = $props();
	const icon = (name: string) => baseSet.find((one) => one.name === name)!.d;
	const TUNE = 'M440-120v-240h80v80h320v80H520v80h-80Zm-320-80v-80h240v80H120Zm160-160v-80H120v-80h160v-80h80v240h-80Zm160-80v-80h400v80H440Zm160-160v-240h80v80h160v80H680v80h-80Zm-480-80v-80h400v80H120Z';
	const tabs = [
		{ href: '#explorar', label: 'Explorar', icon: icon('category') },
		{ href: '#coleccion', label: 'Colección', icon: icon('inventory_2') },
		{ href: '#agenda', label: 'Agenda', icon: icon('calendar_month'), count: 2 },
		{ href: '#cuenta', label: 'Cuenta', icon: icon('account_circle') }
	];
	// A status screen in each of its four tones (10 Status screen in its tone): the circle takes the symbol and the tone of the badge of its status
	const statuses: Record<string, { status: Status; title: string; lede: string; paid: string; answers: string[] }> = {
		'status-waiting': { status: 'waiting', title: 'Acepta el cobro en tu banco', lede: 'Te llegó un cobro de $61. Quedan 9 min.', paid: 'Por transferencia', answers: ['Cambiar número', 'Reenviar cobro'] },
		'status-attention': { status: 'attention', title: 'Acepta el cobro en tu banco', lede: 'Quedan 2 min para aceptarlo.', paid: 'Por transferencia', answers: ['Cambiar número', 'Reenviar cobro'] },
		'status-done': { status: 'done', title: 'Pagado', lede: 'Tu solicitud ya está en proceso.', paid: 'Pagado por transferencia', answers: ['Ver mi solicitud'] },
		'status-failed': { status: 'failed', title: 'Se venció el cobro', lede: 'No se te cobró nada.', paid: 'Sin pagar', answers: ['Pagar al recibir', 'Enviar otro cobro'] }
	};
	let settings = $state(screen === 'settings');
	let news = $state(true);
</script>

{#snippet glyph(name: string, d?: string)}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={d ?? icon(name)} /></svg>
{/snippet}
{#snippet back()}
	<button type="button" class="t-iconbtn" aria-label="Regresar">{@render glyph('arrow_back')}</button>
{/snippet}
{#snippet foot()}
	<div class="t-minifoot"><span>Hecho con Producto</span><a href="#privacidad">Privacidad</a><a href="#terminos">Términos</a></div>
{/snippet}
{#snippet primary(text: string)}
	<button type="button" class="t-btn t-btn--primary t-btn--block">{text}</button>
{/snippet}
{#snippet title(text: string, lede: string)}
	<div class="t-flow-head"><h1>{text}</h1><p>{lede}</p></div>
{/snippet}

<div class="telar" data-theme={theme} data-screen={screen}>
	{#if screen === 'notices' || screen === 'settings'}
		<main class="tab">
			<header class="t-pagehead t-pagehead--tab"><h1>Agenda</h1><button type="button" class="t-iconbtn" aria-label="Ajustes de agenda" onclick={() => (settings = true)}>{@render glyph('', TUNE)}</button></header>
			<div class="t-seg" role="tablist" aria-label="Estado">
				<button type="button" role="tab" aria-selected="true" aria-pressed="true">Nuevas · 2</button>
				<button type="button" role="tab" aria-selected="false">En curso · 1</button>
				<button type="button" role="tab" aria-selected="false">Listas · 0</button>
			</div>
			<!-- The notice goes under the fixed controls and above the content, and its action leads to where the setting changes -->
			<a href="#ajustes" class="t-notice t-notice--warning t-notice--action" onclick={(event) => { event.preventDefault(); settings = true; }}>
				{@render glyph('error')}<span><b>Solicitudes en pausa</b>Nadie puede enviar solicitudes nuevas. Toca para ver los ajustes.</span>{@render glyph('chevron_right')}
			</a>
			<div class="t-sechead"><h3>Grupo uno · 1</h3></div>
			<div class="t-card">
				<b>Solicitud 7F3K</b>
				<span>10:41 · hace 2 min</span>
				<span>2 × Elemento uno</span>
				<span>1 × Elemento dos</span>
			</div>
		</main>
		<TabBar label="Secciones" current={2} {tabs} />
		{#if screen === 'settings'}
			<Sheet bind:open={settings} label="Ajustes de agenda">
				{#snippet header()}<SheetTaskHead title="Ajustes de agenda" detail="Agenda" close="Cerrar" onclose={() => (settings = false)} done="Guardar" form="settings" />{/snippet}
				<form id="settings" style="display:flex;flex-direction:column;gap:16px" onsubmit={(event) => { event.preventDefault(); settings = false; }}>
					<div class="t-sechead"><h3>Recepción</h3></div>
					<div class="t-group">
						<label class="t-line"><span>Recibir solicitudes<small>Si las pausas, nadie puede enviar nuevas.</small></span><input type="checkbox" class="t-switch" role="switch" checked /></label>
					</div>
					<div class="t-sechead"><h3>Avisos</h3></div>
					<div class="t-group">
						<label class="t-line"><span>Solicitudes nuevas<small>En este teléfono</small></span><input type="checkbox" class="t-switch" role="switch" checked /></label>
					</div>
					<div class="t-sechead"><h3>Dónde y cuándo</h3></div>
					<div class="t-group">
						<a class="t-line" href="#lugares"><span>Lugares</span><span>6</span>{@render glyph('chevron_right')}</a>
						<a class="t-line" href="#horarios"><span>Horarios</span>{@render glyph('chevron_right')}</a>
					</div>
				</form>
			</Sheet>
		{/if}
	{:else if screen === 'flow-high'}
		<FlowScreen line="high" {back} {foot}>
			{@render title('Entra a tu cuenta', 'Entra para seguir donde te quedaste.')}
			<div class="t-field"><label class="t-label" for="m-mail">Correo</label><input id="m-mail" class="t-input" type="email" /></div>
			<div class="t-field"><label class="t-label" for="m-pass">Contraseña</label><input id="m-pass" class="t-input" type="password" /></div>
			<button type="button" class="t-link">Olvidé mi contraseña</button>
			{#snippet action()}{@render primary('Entrar')}{/snippet}
		</FlowScreen>
	{:else if screen === 'flow-head'}
		<!-- The head given to FlowScreen: the title and the sentence are the product's, and FlowScreen gives them their place and their letter -->
		<FlowScreen title="Entra a tu cuenta" subtitle="Entra para seguir donde te quedaste." {back} {foot}>
			<div class="t-field"><label class="t-label" for="h-mail">Correo</label><input id="h-mail" class="t-input" type="email" /></div>
			{#snippet action()}{@render primary('Continuar')}{/snippet}
		</FlowScreen>
	{:else if screen === 'flow-title'}
		<FlowScreen title="¿Cómo te llamas?" {back} {foot}>
			<div class="t-field"><label class="t-label" for="h-name">Nombre</label><input id="h-name" class="t-input" /></div>
			{#snippet action()}{@render primary('Continuar')}{/snippet}
		</FlowScreen>
	{:else if screen === 'flow-notice'}
		<!-- The notice given to FlowScreen: the product writes it, and FlowScreen puts it under the title -->
		<FlowScreen title="Entra a tu cuenta" {back} {foot}>
			{#snippet notice()}
				<div class="t-notice t-notice--warning" role="status">{@render glyph('error')}<div><b>Tu cuenta está en pausa</b>Puedes entrar, pero nadie verá tus cambios.</div></div>
			{/snippet}
			<div class="t-field"><label class="t-label" for="n-mail">Correo</label><input id="n-mail" class="t-input" type="email" /></div>
			{#snippet action()}{@render primary('Entrar')}{/snippet}
		</FlowScreen>
	{:else if screen === 'flow-mid'}
		<FlowScreen line="mid" {foot}>
			{@render title('Crea tu contraseña', 'Es tu primera vez. Cambia la contraseña que te dimos por una tuya.')}
			<div class="t-field"><label class="t-label" for="m-new">Contraseña nueva</label><input id="m-new" class="t-input" type="password" /><span class="t-help">Mínimo 8 caracteres, con letras, números y signos.</span></div>
			<label class="t-checkline"><input type="checkbox" class="t-check" /><span>Acepto los <a class="t-link t-link--inline" href="#terminos">Términos</a> y la <a class="t-link t-link--inline" href="#privacidad">Privacidad</a>.</span></label>
			{#snippet action()}{@render primary('Guardar y entrar')}{/snippet}
			{#snippet textAction()}<button type="button" class="t-btn t-btn--text t-btn--block">Salir</button>{/snippet}
		</FlowScreen>
	{:else if screen === 'flow-low'}
		<FlowScreen line="short" {back} {foot}>
			<div class="t-statehead">
				<span class="ico">{@render glyph('mark_email_read')}</span>
				<h1>Revisa tu correo</h1>
				<p>Te enviamos un enlace a nombre@correo.mx para cambiar la contraseña.</p>
			</div>
			{#snippet action()}{@render primary('Volver a Entrar')}{/snippet}
		</FlowScreen>
	{:else if statuses[screen]}
		{@const { status, title, lede, paid, answers } = statuses[screen]}
		{@const symbol = STATUS_SYMBOLS[status]}
		<FlowScreen line="short" {foot}>
			<div class="t-statehead t-statehead--{symbol.tone}">
				<span class="ico"><svg class="t-ico" viewBox={symbol.viewBox} aria-hidden="true">{#each symbol.shapes as { tag, ...attributes }, at (at)}<svelte:element this={tag} {...attributes} />{/each}</svg></span>
				<h1>{title}</h1>
				<p>{lede}</p>
			</div>
			<div class="t-items">
				<div class="t-item"><i>1 ×</i><span>Elemento uno<small>Opción dos · Sin opción tres</small></span></div>
				<div class="t-item"><i>1 ×</i><span>Elemento dos</span></div>
			</div>
			<div class="t-total"><div><span>Total</span><small>{paid}</small></div><span>$61</span></div>
			{#snippet action()}
				<!-- Two answers are the decision pair, the next step at the right; one is the main action across the width -->
				<div class="t-decide">{#each answers as answer, at (answer)}<button type="button" class="t-btn {at === answers.length - 1 ? 't-btn--primary' : 't-btn--secondary'}">{answer}</button>{/each}</div>
			{/snippet}
		</FlowScreen>
	{:else if screen === 'flow-keyboard'}
		<!-- The keyboard of a phone is not a thing of the page: this is the screen as it looks with the keyboard open, with the classes of FlowScreen and a block where the keys are, drawn over the zone below that stays in its place -->
		<div class="t-flowscreen is-keyboard">
			<div class="t-flow-top"><span>{@render back()}</span><span></span></div>
			<div class="t-flow-content">
				{@render title('Recupera tu acceso', 'Te enviaremos un enlace para cambiar la contraseña.')}
				<div class="t-field"><label class="t-label" for="m-rec">Correo</label><input id="m-rec" class="t-input" type="email" /></div>
			</div>
			<div class="t-flow-bottom">{@render primary('Enviar enlace')}<span class="slot"></span>{@render foot()}</div>
			<div class="keys" role="img" aria-label="Teclado">Teclado</div>
		</div>
	{:else if screen === 'empty'}
		<!-- An empty list in a tab screen: Telar centers it in the free space, and on a short phone the icon goes before the button -->
		<TabScreen title="Colección" {tabs} current={1} label="Secciones">
			{#snippet actions()}<button type="button" class="t-iconbtn" aria-label="Crear elemento">{@render glyph('add')}</button>{/snippet}
			<div class="pills">
				<button type="button" class="t-pill" aria-pressed="true">Todos</button>
				<button type="button" class="t-pill" aria-pressed="false">Activos</button>
				<button type="button" class="t-pill" aria-pressed="false">Pausados</button>
			</div>
			<div class="t-empty">
				{@render glyph('inventory_2')}
				<h4>Aún no hay elementos</h4>
				<p>Cuando agregues el primero, aparecerá aquí.</p>
				<button type="button" class="t-btn t-btn--primary">Agregar elemento</button>
			</div>
		</TabScreen>
	{:else if screen === 'terms'}
		<main class="t-read read">
			<header class="t-pagehead">{@render back()}<h1>Términos</h1></header>
			<p class="t-legal-date">Vigentes desde el 17 de noviembre de 2026</p>
			<div class="t-legal">
				<section>
					<h3>Lo que publicas</h3>
					<p>Eres responsable de lo que publicas:</p>
					<ul>
						<li>Los textos y las fotos de tus elementos.</li>
						<li>Los datos de contacto que muestras.</li>
					</ul>
				</section>
				<section><h3>Lo que hace el producto</h3><p>Muestra tu información y te ayuda a organizarla. No vende ni cobra por ti.</p></section>
				<section><h3>El servicio</h3><p>Se ofrece tal como está: puede tener pausas o fallas.</p></section>
				<section><h3>Cambios</h3><p>Si cambiamos estos términos, te lo decimos al entrar y te pedimos aceptarlos.</p></section>
			</div>
		</main>
	{:else if screen === 'news'}
		<main class="tab">
			<header class="t-pagehead t-pagehead--tab"><h1>Inicio</h1></header>
			<div class="t-group">
				{#each ['uno', 'dos', 'tres'] as name (name)}<a class="t-line" href="#{name}"><span>Elemento {name}<small>Detalle breve</small></span>{@render glyph('chevron_right')}</a>{/each}
			</div>
		</main>
		<Sheet bind:open={news} label="Lo nuevo">
				{#snippet header()}<SheetTaskHead title="Lo nuevo" detail="Versión 2.4" close="Cerrar" onclose={() => (news = false)} />{/snippet}
			{#each [['calendar_month', 'Horario por día', 'Desde Ajustes'], ['image', 'Fotos en tus elementos', 'Desde cada elemento'], ['qr_code_2', 'Código para compartir', 'Desde Inicio']] as [name, text, where] (name)}
				<div class="t-line"><span class="t-icircle">{@render glyph(name)}</span><span>{text}<small>{where}</small></span></div>
			{/each}
			<button type="button" class="t-btn t-btn--primary t-btn--block" onclick={() => (news = false)}>Entendido</button>
		</Sheet>
	{/if}
</div>

<style>
	:global(body) {
		margin: 0;
		font-family: var(--font-text);
		color: var(--text);
	}
	.telar {
		position: relative;
		width: 100vw;
		min-height: 100vh;
		overflow: hidden;
	}
	.tab {
		display: grid;
		gap: 16px;
		align-content: start;
		padding: 56px 16px 120px;
	}
	/* The page for reading keeps its own column and gaps (t-read): only the room of the status bar of the frame is added */
	.read {
		padding-top: 56px;
	}
	.pills {
		display: flex;
		gap: 8px;
	}
	.keys {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 291px;
		display: grid;
		place-items: center;
		z-index: 1;
		background: var(--surface-alt);
		color: var(--text-muted);
	}
	</style>
