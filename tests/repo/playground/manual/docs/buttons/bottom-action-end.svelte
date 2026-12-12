<script lang="ts">
	import BottomAction from '../../../../../../components/BottomAction/BottomAction.svelte';
	/** Opens at the end of the list, as a person who scrolled down to it sees it. */
	const atEnd = (box: HTMLElement) => {
		box.scrollTop = box.scrollHeight;
	};
</script>

<div class="box">
	<div class="scroll" {@attach atEnd}>
		<div class="t-screen">
			<div class="t-screen-body">
				<header class="t-pagehead"><h1>Proyecto uno</h1></header>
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
			<BottomAction label="Ver selección · 3 elementos" href="#" />
		</div>
	</div>
</div>

<style>
	/* The box of the manual is the screen: what is fixed in the screen stays in the box, and the box scrolls like the page. */
	.box{ transform:translateZ(0);position:relative;width:100%;max-width:390px;height:640px;margin:0 auto;border-radius:var(--radius-block);overflow:hidden;background:var(--surface);box-shadow:0 0 0 1px var(--line);color:var(--text)}
	.scroll{ height:100%;overflow:auto}
	.scroll>.t-screen{ min-height:100%;flex:none}
	.list{ display:flex;flex-direction:column;gap:8px}
</style>
