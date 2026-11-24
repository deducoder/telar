<script lang="ts" module>
	export const piece = {
		title: 'Tab bar',
		board: '06 Page',
		states: [
			'Primera activa',
			'Con conteo',
			'Última activa'
		],
		checks: {
			'Primera activa': '.t-tabbar > span + a[aria-current="page"][href="#inicio"]',
			'Con conteo': '.t-tabbar > a[aria-current="page"][href="#pedidos"] > .t-tabbar-badge',
			'Última activa': '.t-tabbar > a[aria-current="page"][href="#ajustes"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import TabBar from '../../../../components/TabBar.svelte';
const frame = 'position:relative;height:240px;width:100%;overflow:hidden;transform:translateZ(0);border:1px solid var(--line);border-radius:var(--radius-card);background:var(--surface)';
	const HOME = 'M841-518v318q0 33-23.5 56.5T761-120H201q-33 0-56.5-23.5T121-200v-318q-23-21-35.5-54t-.5-72l42-136q8-26 28.5-43t47.5-17h556q27 0 47 16.5t29 43.5l42 136q12 39-.5 71T841-518Zm-272-42q27 0 41-18.5t11-41.5l-22-140h-78v148q0 21 14 36.5t34 15.5Zm-180 0q23 0 37.5-15.5T441-612v-148h-78l-22 140q-4 24 10.5 42t37.5 18Zm-178 0q18 0 31.5-13t16.5-33l22-154h-78l-40 134q-6 20 6.5 43t41.5 23Zm540 0q29 0 42-23t6-43l-42-134h-76l22 154q3 20 16.5 33t31.5 13ZM201-200h560v-282q-5 2-6.5 2H751q-27 0-47.5-9T663-518q-18 18-41 28t-49 10q-27 0-50.5-10T481-518q-17 18-39.5 28T393-480q-29 0-52.5-10T299-518q-21 21-41.5 29.5T211-480h-4.5q-2.5 0-5.5-2v282Zm560 0H201h560Z';
	const BAG = 'M200-80q-33 0-56.5-23.5T120-160v-451q-18-11-29-28.5T80-680v-120q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v120q0 23-11 40.5T840-611v451q0 33-23.5 56.5T760-80H200Zm0-520v440h560v-440H200Zm-40-80h640v-120H160v120Zm200 280h240v-80H360v80Zm120 20Z';
	const GRID = 'm260-520 220-360 220 360H260ZM700-80q-75 0-127.5-52.5T520-260q0-75 52.5-127.5T700-440q75 0 127.5 52.5T880-260q0 75-52.5 127.5T700-80Zm-580-20v-320h320v320H120Zm580-60q42 0 71-29t29-71q0-42-29-71t-71-29q-42 0-71 29t-29 71q0 42 29 71t71 29Zm-500-20h160v-160H200v160Zm202-420h156l-78-126-78 126Zm78 0ZM360-340Zm340 80Z';
	const USER = 'M234-276q51-39 114-61.5T480-360q69 0 132 22.5T726-276q35-41 54.5-93T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 59 19.5 111t54.5 93Zm146.5-204.5Q340-521 340-580t40.5-99.5Q421-720 480-720t99.5 40.5Q620-639 620-580t-40.5 99.5Q539-440 480-440t-99.5-40.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm100-95.5q47-15.5 86-44.5-39-29-86-44.5T480-280q-53 0-100 15.5T294-220q39 29 86 44.5T480-160q53 0 100-15.5ZM523-537q17-17 17-43t-17-43q-17-17-43-17t-43 17q-17 17-17 43t17 43q17 17 43 17t43-17Zm-43-43Zm0 360Z';
</script>

<State name="Primera activa"><div style={frame}><TabBar label="Secciones" current={0} tabs={[{ href: '#inicio', label: 'Inicio', icon: HOME }, { href: '#pedidos', label: 'Pedidos', icon: BAG, count: 3 }, { href: '#catalogo', label: 'Catálogo', icon: GRID }, { href: '#ajustes', label: 'Ajustes', icon: USER }]} /></div></State>
<State name="Con conteo"><div style={frame}><TabBar label="Secciones" current={1} tabs={[{ href: '#inicio', label: 'Inicio', icon: HOME }, { href: '#pedidos', label: 'Pedidos', icon: BAG, count: 3 }, { href: '#catalogo', label: 'Catálogo', icon: GRID }, { href: '#ajustes', label: 'Ajustes', icon: USER }]} /></div></State>
<State name="Última activa"><div style={frame}><TabBar label="Secciones" current={3} tabs={[{ href: '#inicio', label: 'Inicio', icon: HOME }, { href: '#pedidos', label: 'Pedidos', icon: BAG, count: 3 }, { href: '#catalogo', label: 'Catálogo', icon: GRID }, { href: '#ajustes', label: 'Ajustes', icon: USER }]} /></div></State>
