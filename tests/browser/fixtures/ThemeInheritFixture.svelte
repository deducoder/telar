<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	void theme;
</script>

<p style="margin:8px">Theming</p>
<!-- Every case of 06 Theming: a .telar with no data-theme of its own, in each place it can be. -->
<div class="telar" id="ref-light" data-theme="light"></div>
<div class="telar" id="ref-dark" data-theme="dark"></div>
<div class="telar" id="ref-light-jade" data-theme="light" data-accent="jade"></div>
<div class="telar" id="ref-dark-jade" data-theme="dark" data-accent="jade"></div>

<div data-theme="dark"><div class="telar" id="in-dark"></div></div>
<div data-theme="light"><div class="telar" id="in-light"></div></div>
<div class="telar" id="alone"></div>
<div class="telar" id="own-light" data-theme="light"></div>
<div class="telar" id="own-dark" data-theme="dark"></div>
<div class="telar" data-theme="dark"><div class="telar" id="nested-in-dark"></div></div>
<div class="telar" data-theme="light"><div class="telar" id="nested-in-light"></div></div>
<div data-theme="dark"><div class="telar" data-theme="light"><div class="telar" id="light-between"></div></div></div>
<div data-theme="dark"><div class="telar" id="accent-in-dark" data-accent="jade"></div></div>
<div data-theme="dark"><div data-theme="light"><div class="telar" id="accent-light-between" data-accent="jade"></div></div></div>
<div class="telar" id="accent-alone" data-accent="jade"></div>
