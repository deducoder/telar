<script lang="ts">
	let { form = 'full', ...props }: { form?: string; [prop: string]: any } = $props();
</script>

{#if form === 'full'}
	<footer class="t-foot t-foot--wide">
		<div class="top">
			<div class="who">
				<span class="brand">Espacio Uno</span>
				<p class="about">Una frase corta que presenta el lugar y lo que hace.</p>
				<div>
					<span class="lbl">Síguenos</span>
					<div class="social">
						<a href="#" aria-label="Instagram de Espacio Uno">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-280q83 0 141.5-58.5T680-480q0-83-58.5-141.5T480-680q-83 0-141.5 58.5T280-480q0 83 58.5 141.5T480-280Zm0-80q-50 0-85-35t-35-85q0-50 35-85t85-35q50 0 85 35t35 85q0 50-35 85t-85 35Zm220-260q21 0 35.5-14.5T750-670q0-21-14.5-35.5T700-720q-21 0-35.5 14.5T650-670q0 21 14.5 35.5T700-620ZM280-120q-66 0-113-47t-47-113v-400q0-66 47-113t113-47h400q66 0 113 47t47 113v400q0 66-47 113t-113 47H280Zm0-80h400q33 0 56.5-23.5T760-280v-400q0-33-23.5-56.5T680-760H280q-33 0-56.5 23.5T200-680v400q0 33 23.5 56.5T280-200Z" /></svg>
						</a>
						<a href="#" aria-label="Correo de Espacio Uno">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z" /></svg>
						</a>
						<a href="#" aria-label="Sitio de Espacio Uno">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280H280q-83 0-141.5-58.5T80-480q0-83 58.5-141.5T280-680h160v80H280q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM320-440v-80h320v80H320Zm200 160v-80h160q50 0 85-35t35-85q0-50-35-85t-85-35H520v-80h160q83 0 141.5 58.5T880-480q0 83-58.5 141.5T680-280H520Z" /></svg>
						</a>
					</div>
				</div>
			</div>
			<div class="cols">
				<div>
					<span class="lbl">Ubicación</span>
					<span>Calle Real 12, Centro</span>
					<a href="#">Abrir mapa</a>
				</div>
				<div>
					<span class="lbl">Contacto</span>
					<a href="#">Escribir</a>
				</div>
			</div>
		</div>
		<div class="strip">
			<a href="#">Hecho con Producto</a>
			<span class="fl">
				<a href="#">Privacidad</a>
				<a href="#">Términos</a>
			</span>
			<span>© 2026 Espacio Uno</span>
		</div>
	</footer>
{:else if form === 'bare'}
	<footer class="t-foot t-foot--wide">
		<div class="top">
			<div class="who">
				<span class="brand">Espacio Uno</span>
				<p class="about">Una frase corta que presenta el lugar y lo que hace.</p>
			</div>
		</div>
		<div class="strip">
			<a href="#">Hecho con Producto</a>
			<span class="fl">
				<a href="#">Privacidad</a>
				<a href="#">Términos</a>
			</span>
			<span>© 2026 Espacio Uno</span>
		</div>
	</footer>
{:else}
	<footer class="t-minifoot">
		<span>Hecho con Producto</span>
		<span class="fl">
			<a href="#">Privacidad</a>
			<a href="#">Términos</a>
		</span>
	</footer>
{/if}
