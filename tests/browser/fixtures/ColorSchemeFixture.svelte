<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	void theme;
</script>

<p style="margin:8px">Color scheme</p>
<!-- A .telar in each place it can be, with a mark whose color is black in a light color scheme and white in a dark one. -->
<div data-theme="dark"><div class="telar" id="in-dark"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div></div>
<div data-theme="light"><div class="telar" id="in-light"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div></div>
<div data-theme="dark"><div data-theme="light"><div class="telar" id="light-between"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div></div></div>
<div class="telar" data-theme="dark"><div class="telar" id="nested-in-dark"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div></div>
<div class="telar" data-theme="light"><div class="telar" id="nested-in-light"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div></div>
<div class="telar" id="alone"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div>
<div data-theme="dark"><div class="telar" id="own-light" data-theme="light"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div></div>
<div data-theme="light"><div class="telar" id="own-dark" data-theme="dark"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div></div>
<div class="telar" id="own-light-alone" data-theme="light"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div>
<div class="telar" id="own-dark-alone" data-theme="dark"><span style="color:light-dark(rgb(0,0,0),rgb(255,255,255))">Aa</span></div>
