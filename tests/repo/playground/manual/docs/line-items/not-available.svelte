<script lang="ts">
	import SwipeRemove from '../../../../../../components/SwipeRemove/SwipeRemove.svelte';
</script>

<div style="display:flex;flex-direction:column;gap:24px">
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
						<span class="t-li-p">$36</span>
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
	</div>
</div>
<div class="t-section">
	<h4>No disponible</h4>
	<div class="t-li-cards">
		<SwipeRemove removeName="Quitar Elemento tres">
			<div class="t-li t-li--edit is-off">
				<span class="t-img t-img--thumb"></span>
				<div class="t-li-b">
					<div class="t-li-r">
						<span class="t-li-t">
							<span>Elemento tres</span>
						</span>
						<span class="t-li-p">$42</span>
					</div>
					<div class="t-stepper t-stepper--small">
						<button aria-label="Menos" disabled>
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
								<path d="M200-440v-80h560v80H200Z" />
							</svg>
						</button>
						<output>2</output>
						<button aria-label="Más" disabled>
							<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true">
								<path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" />
							</svg>
						</button>
					</div>
				</div>
			</div>
		</SwipeRemove>
	</div>
</div>
</div>
