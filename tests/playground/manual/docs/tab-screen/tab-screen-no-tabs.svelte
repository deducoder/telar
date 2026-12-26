<div class="box">
	<div class="scroll">
		<div class="t-screen">
			<div class="t-screen-body">
				<header class="t-pagehead t-pagehead--tab">
					<h1>Elementos</h1>
					<button class="t-iconbtn" aria-label="Crear elemento"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button>
				</header>
				<div class="pills">
					<button class="t-pill" aria-pressed="true">Todos</button>
					<button class="t-pill" aria-pressed="false">Activos</button>
					<button class="t-pill" aria-pressed="false">Pausados</button>
				</div>
				<div class="list">
					<a class="t-row" href="#"><span>Elemento uno<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
					<a class="t-row" href="#"><span>Elemento dos<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
					<a class="t-row" href="#"><span>Elemento tres<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
					<a class="t-row" href="#"><span>Elemento cuatro<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
					<a class="t-row" href="#"><span>Elemento cinco<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
					<a class="t-row" href="#"><span>Elemento seis<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
					<a class="t-row" href="#"><span>Elemento siete<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
					<a class="t-row" href="#"><span>Elemento ocho<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
					<a class="t-row" href="#"><span>Elemento nueve<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
					<a class="t-row" href="#"><span>Elemento diez<small>Una descripción corta</small></span><svg class="t-ico t-ico--20" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg></a>
				</div>
			</div>
			<div class="t-sumbar-wrap">
				<div class="t-sumbar">
					<span class="t-sumbar-t"><b>2 elementos</b><small>$240.00</small></span>
					<button class="t-btn t-btn--primary">Continuar</button>
				</div>
			</div>
		</div>
	</div>
</div>
<style>
	/* The box of the manual is the screen: what is fixed in the screen stays in the box, and the box scrolls like the page. */
	.box{ transform:translateZ(0);position:relative;width:100%;max-width:390px;height:640px;margin:0 auto;border-radius:var(--radius-block);overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.scroll{ height:100%;overflow:auto}
	.scroll>.t-screen{ min-height:100%;flex:none}
	.pills{ display:flex;gap:8px}
	.list{ display:flex;flex-direction:column;gap:8px}
</style>
