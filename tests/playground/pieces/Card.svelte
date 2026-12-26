<script lang="ts" module>
	export const piece = {
		title: 'Card',
		board: '05 Surfaces',
		states: [
			'Head, content and actions',
			'Only content',
			'Opens its detail',
			'Opens its detail, hover',
			'Opens its detail, pressed',
			'Opens its detail, focus',
			'Opens its detail, with options',
			'Default',
			'Anil',
			'Teja',
			'Encino',
			'With photo',
			'With photo, hover',
			'With photo, pressed',
			'Compact with fields',
			'Controls inside a card'
		],
		checks: {
			'Head, content and actions': '.t-card > .t-card-head + .t-card-body + .t-card-foot > .t-btn',
			'Only content': '.t-card > .t-card-body:only-child',
			'Opens its detail': '.t-card--open h4 > a[href]',
			'Opens its detail, hover': '.t-card--open.is-hover',
			'Opens its detail, pressed': '.t-card--open.is-active',
			'Opens its detail, focus': '.t-card--open.is-focus',
			'Opens its detail, with options': '.t-card--open > .t-card-head [aria-haspopup]',
			'Default': '.t-card:not([class*="t-card--"])',
			'Anil': '.t-card--anil',
			'Teja': '.t-card--teja',
			'Encino': '.t-card--encino',
			'With photo': 'a.t-card--photo',
			'With photo, hover': 'a.t-card--photo.is-hover',
			'With photo, pressed': 'a.t-card--photo.is-active',
			'Compact with fields': '.t-card--compact > .t-card-head + .t-field',
			'Controls inside a card': '.t-card[data-veil] > .t-input'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Badge from '../../../components/Badge/Badge.svelte';
	import Button from '../../../components/Button/Button.svelte';
	import Card from '../../../components/Card/Card.svelte';
	import Menu from '../../../components/Menu/Menu.svelte';
</script>

<State name="Head, content and actions"><Card title="Permiso de obra" detail="Vence el 30 de diciembre">{#snippet options()}<Menu label="Más opciones" triggerClass="t-iconbtn t-iconbtn--plain" items={[{ value: 'share', label: 'Compartir' }]}>{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}</Menu>{/snippet}<p>Faltan dos documentos.</p>{#snippet actions()}<Button variant="text">Rechazar</Button><Button>Aceptar</Button>{/snippet}</Card></State>
<State name="Only content"><Card><p>Una nota breve, sin título ni acciones.</p></Card></State>
<State name="Opens its detail"><Card title="Taller de dibujo" detail="Sábados, 10:00" href="#taller"><p>Quedan 4 lugares.</p></Card></State>
<State name="Opens its detail, hover"><article class="t-card t-card--open is-hover"><div class="t-card-head"><div><h4><a href="#taller">Taller de dibujo</a></h4><span>Sábados, 10:00</span></div></div><div class="t-card-body"><p>Quedan 4 lugares.</p></div></article></State>
<State name="Opens its detail, pressed"><article class="t-card t-card--open is-active"><div class="t-card-head"><div><h4><a href="#taller">Taller de dibujo</a></h4><span>Sábados, 10:00</span></div></div><div class="t-card-body"><p>Quedan 4 lugares.</p></div></article></State>
<State name="Opens its detail, focus"><article class="t-card t-card--open is-focus"><div class="t-card-head"><div><h4><a href="#taller">Taller de dibujo</a></h4><span>Sábados, 10:00</span></div></div><div class="t-card-body"><p>Quedan 4 lugares.</p></div></article></State>
<State name="Opens its detail, with options"><Card title="Mural del centro" detail="Empieza el 8 de enero" href="#mural">{#snippet status()}<Badge status="running" label="En curso" plain />{/snippet}{#snippet options()}<Menu label="Más opciones" triggerClass="t-iconbtn t-iconbtn--plain" items={[{ value: 'share', label: 'Compartir' }]}>{#snippet trigger()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-160q-33 0-56.5-23.5T400-240q0-33 23.5-56.5T480-320q33 0 56.5 23.5T560-240q0 33-23.5 56.5T480-160Zm0-240q-33 0-56.5-23.5T400-480q0-33 23.5-56.5T480-560q33 0 56.5 23.5T560-480q0 33-23.5 56.5T480-400Zm0-240q-33 0-56.5-23.5T400-720q0-33 23.5-56.5T480-800q33 0 56.5 23.5T560-720q0 33-23.5 56.5T480-640Z" /></svg>{/snippet}</Menu>{/snippet}<p>Falta elegir los colores del muro norte.</p></Card></State>
<State name="Default"><div class="t-card"><h4>Elemento</h4><p>Detalle breve del elemento.</p></div></State>
<State name="Anil"><div class="t-card t-card--anil"><h4>Elemento uno</h4><p>Detalle breve del elemento.</p></div></State>
<State name="Teja"><div class="t-card t-card--teja"><h4>Elemento dos</h4><p>Detalle breve del elemento.</p></div></State>
<State name="Encino"><div class="t-card t-card--encino"><h4>Elemento tres</h4><p>Detalle breve del elemento.</p></div></State>
<State name="With photo"><a class="t-card t-card--photo" href="#elemento" style="width:180px"><span class="ph t-img"></span><h4>Elemento uno</h4></a></State>
<State name="With photo, hover"><a class="t-card t-card--photo is-hover" href="#elemento" style="width:180px"><span class="ph t-img"></span><h4>Elemento uno</h4></a></State>
<State name="With photo, pressed"><a class="t-card t-card--photo is-active" href="#elemento" style="width:180px"><span class="ph t-img"></span><h4>Elemento uno</h4></a></State>
<State name="Compact with fields"><div class="t-card t-card--compact" style="width:320px"><div class="t-card-head"><div><h4>Contacto 1</h4></div></div><div class="t-field"><label class="t-label" for="c-name">Nombre</label><input id="c-name" class="t-input" placeholder="Elemento uno" /></div><div class="t-field"><label class="t-label" for="c-phone">Teléfono</label><input id="c-phone" class="t-input" inputmode="tel" placeholder="000 000 0000" /></div></div></State>
<State name="Controls inside a card"><div class="t-card" data-veil style="width:320px"><input class="t-input" aria-label="Nombre" placeholder="Elemento uno" /><div style="display:flex;gap:8px"><button type="button" class="t-pill">Todos</button><button type="button" class="t-pill" aria-pressed="true">Activos</button></div><div class="t-seg" role="group" aria-label="Vista"><button type="button" aria-pressed="true">Día</button><button type="button" aria-pressed="false">Semana</button></div><div class="t-stepper"><button type="button" aria-label="Menos">−</button><output>1</output><button type="button" aria-label="Más">+</button></div><div class="t-days" role="group" aria-label="Días"><button type="button" aria-pressed="true">L</button><button type="button" aria-pressed="false">M</button><button type="button" aria-pressed="false">M</button></div><span class="t-badge" style="align-self:flex-start">Nuevo</span><button type="button" class="t-iconbtn" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button><div class="t-meters"><div class="t-meter"><span><span>Fotos</span><span>3 de 10</span></span><span class="track"><i style="width:30%"></i></span></div></div></div></State>
