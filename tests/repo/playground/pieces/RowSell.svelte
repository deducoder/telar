<script lang="ts" module>
	export const piece = {
		title: 'Row that sells',
		board: '04 Lists',
		states: [
			'Default',
			'With promotion',
			'No photo',
			'Long name',
			'Unavailable',
			'Linked'
		],
		checks: {
			'Default': '.t-row--sell .t-row-price b',
			'With promotion': '.t-row-tags .t-badge--accent',
			'No photo': '.t-row--sell > .t-thumb-empty',
			'Long name': '.t-row-n',
			'Unavailable': '.t-row-price.is-off',
			'Linked': '.t-row--sell > a.t-row-b'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Default"><div class="t-row t-row--sell"><span class="ph t-img t-img--thumb"></span><span class="t-row-b"><span class="t-row-n">Elemento uno</span></span><span class="t-row-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></State>
<State name="With promotion"><div class="t-row t-row--sell"><span class="ph t-img t-img--thumb"></span><span class="t-row-b"><span class="t-row-n">Elemento uno</span><span class="t-row-tags"><span class="t-badge t-badge--accent">2x1</span></span></span><span class="t-row-price"><b>$85</b><s>$120</s></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></State>
<State name="No photo"><div class="t-row t-row--sell"><span class="t-thumb-empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm40-80h480L570-480 450-320l-90-120-120 160Zm-40 80v-560 560Z" /></svg></span><span class="t-row-b"><span class="t-row-n">Elemento sin imagen</span></span><span class="t-row-price"><b>$40</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></State>
<State name="Long name"><div class="t-row t-row--sell"><span class="ph t-img t-img--thumb"></span><span class="t-row-b"><span class="t-row-n">Elemento con nombre largo que ocupa más de una línea en la fila</span></span><span class="t-row-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></State>
<State name="Unavailable"><div class="t-row t-row--sell"><span class="ph t-img t-img--thumb"></span><span class="t-row-b"><span class="t-row-n">Elemento dos</span><span class="t-row-tags"><span class="t-badge t-badge--muted">No disponible</span></span></span><span class="t-row-price is-off"><b>$150</b></span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M324-111.5Q251-143 197-197t-85.5-127Q80-397 80-480t31.5-156Q143-709 197-763t127-85.5Q397-880 480-880t156 31.5Q709-817 763-763t85.5 127Q880-563 880-480t-31.5 156Q817-251 763-197t-127 85.5Q563-80 480-80t-156-31.5ZM480-160q54 0 104-17.5t92-50.5L228-676q-33 42-50.5 92T160-480q0 134 93 227t227 93Zm252-124q33-42 50.5-92T800-480q0-134-93-227t-227-93q-54 0-104 17.5T284-732l448 448ZM480-480Z" /></svg></div></State>
<State name="Linked"><div class="t-row t-row--sell"><span class="ph t-img t-img--thumb"></span><a class="t-row-b" href="#elemento-uno"><span class="t-row-n">Elemento uno</span><small>Descripción breve</small></a><span class="t-row-price"><b>$85</b></span><button type="button" class="t-iconbtn t-iconbtn--primary" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button></div></State>
