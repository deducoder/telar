<script lang="ts">
	import SwipeRemove from '../../../../../../components/SwipeRemove/SwipeRemove.svelte';
</script>

<div class="t-section">
	<h4>Elementos</h4>
	<div class="t-li-cards">
		<SwipeRemove removeName="Quitar Elemento uno">
			<div class="t-li t-li--edit">
				<span class="t-img t-img--thumb"></span>
				<div class="t-li-b">
					<div class="t-li-r">
						<span class="t-li-t">
							<span>Elemento uno</span>
							<small>Detalle breve · Otro detalle</small>
						</span>
						<span class="t-li-p">$60</span>
					</div>
					<div class="t-stepper t-stepper--small">
						<button aria-label="Menos">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
								<path d="M200-440v-80h560v80H200Z" />
							</svg>
						</button>
						<output>2</output>
						<button aria-label="Más">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
								<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
							</svg>
						</button>
					</div>
				</div>
			</div>
		</SwipeRemove>
		<SwipeRemove removeName="Quitar Elemento dos">
			<div class="t-li t-li--edit">
				<span class="t-img t-img--thumb"></span>
				<div class="t-li-b">
					<div class="t-li-r">
						<span class="t-li-t">
							<span>Elemento dos</span>
						</span>
						<span class="t-li-p">$18</span>
					</div>
					<div class="t-stepper t-stepper--small">
						<button aria-label="Quitar">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
								<path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
							</svg>
						</button>
						<output>1</output>
						<button aria-label="Más">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
								<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
							</svg>
						</button>
					</div>
				</div>
			</div>
		</SwipeRemove>
		<SwipeRemove removeName="Quitar Elemento tres">
			<div class="t-li t-li--edit">
				<span class="t-img t-img--thumb"></span>
				<div class="t-li-b">
					<div class="t-li-r">
						<span class="t-li-t">
							<span>Elemento tres</span>
							<small>Detalle breve</small>
						</span>
						<span class="t-li-p">$42</span>
					</div>
					<div class="t-stepper t-stepper--small">
						<button aria-label="Menos">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
								<path d="M200-440v-80h560v80H200Z" />
							</svg>
						</button>
						<output>3</output>
						<button aria-label="Más">
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
								<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
							</svg>
						</button>
					</div>
				</div>
			</div>
		</SwipeRemove>
	</div>
	<div class="t-li-total">
		<span class="t-li-t">
			<span>Total</span>
			<small>Detalle de una línea.</small>
		</span>
		<span class="t-li-p">$120</span>
	</div>
</div>
