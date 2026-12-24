<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:24px;display:flex;flex-direction:column;align-items:flex-start;gap:16px">
	<!-- The controls of the app -->
	<div data-control="a link with the shape of a button"><a class="t-btn t-btn--primary" href="#a">Save</a></div>
	<div data-control="a destructive text button inside the app"><a class="t-btn t-btn--text t-btn--danger" href="#a">Delete</a></div>
	<div data-control="an icon button"><a class="t-iconbtn" href="#a" aria-label="History">+</a></div>
	<div data-control="a floating button"><a class="t-btn t-btn--primary t-btn--icon t-fab" href="#a" aria-label="Add" style="position:static">+</a></div>
	<div data-control="a tab"><div class="t-tabbar" style="--tabs:1"><a href="#a">Home</a></div></div>
	<div data-control="the side navigation"><nav class="t-sidenav"><a href="#a">Home</a></nav></div>
	<div data-control="the account of the side navigation"><nav class="t-sidenav"><a class="t-sidenav-end" href="#a">Account</a></nav></div>
	<div data-control="the header navigation"><header class="t-header"><nav><a href="#a">Home</a></nav></header></div>
	<div data-control="the brand that leads home"><a class="t-topbar-brand" href="#a">Brand</a></div>
	<div data-control="the contents of a page"><nav class="t-toc"><a href="#a">Section</a></nav></div>
	<div data-control="a link row"><div class="t-dl"><a class="t-dl-row" href="#a">Access</a></div></div>
	<div data-control="a row locked by the plan"><a class="t-row t-row--locked" href="#a">Locked</a></div>
	<div data-control="a tracker"><a class="t-tracker" href="#a">Status</a></div>
	<div data-control="a notice with an action"><a class="t-notice t-notice--info t-notice--action" href="#a">Notice</a></div>
	<div data-control="an option of a menu"><div class="t-menu" style="position:static"><a role="menuitem" href="#a">Share</a></div></div>
	<div data-control="an option of the palette"><a class="t-palette-item" href="#a">Result</a></div>
	<div data-control="the wallet button"><div class="t-wallet"><a href="#a">Wallet</a></div></div>
	<div data-control="a link of a link selector"><nav class="t-seg-scroll"><div class="t-seg"><a href="#a" aria-current="page">Page</a><a href="#b">Other</a></div></nav></div>

	<!-- What leads to another screen of the same app: a control too -->
	<div data-control="the row of an item"><a class="t-row" href="/item">Item</a></div>
	<div data-control="the card of an item"><a class="t-card--photo" href="/item">Card</a></div>
	<div data-control="a wide row"><a class="t-wrow" href="/record">Record</a></div>
	<div data-words data-control="a text link"><a class="t-link" href="#a">Details</a></div>
	<div data-words data-control="a link inside a paragraph"><p>Read the <a class="t-link t-link--inline" href="/terms">terms</a>.</p></div>
	<div data-words data-control="a plain link"><a href="#a">Plain</a></div>
	<div data-words data-control="a link of the footer"><footer class="t-foot"><a href="/site">Site</a></footer></div>
	<div data-words data-control="a link of the small footer"><footer class="t-minifoot"><a href="/privacy">Privacy</a></footer></div>
	<div data-control="a text button to a route"><a class="t-btn t-btn--text" href="/place">Place</a></div>

	<!-- A piece with a shape is held without the menu even when it leaves the app: what the browser marks is never its shape -->
	<div data-control="the row of an item on another site"><a class="t-row" href="https://example.com/item">Item</a></div>
	<div data-control="the card of an item on another site"><a class="t-card--photo" href="https://example.com/item">Card</a></div>
	<div data-words data-control="the photo of a card on another site"><div class="t-card t-card--photo"><a class="t-card-ph" href="https://example.com/item">Photo</a></div></div>
	<div data-words data-control="the name of a card on another site"><div class="t-card t-card--photo"><h4><a href="https://example.com/item">Name</a></h4></div></div>
	<div data-control="a card that sells, pressed whole"><div class="t-card t-card--photo t-card--sell"><a class="t-card-ph" href="/item"><span class="ph t-img"></span></a><h4><a href="/item">Sold whole</a></h4><div class="t-card-foot-sell"><span class="t-card-price"><b>$45</b></span></div></div></div>
	<div data-control="a card that opens its detail, pressed whole"><article class="t-card t-card--open"><div class="t-card-head"><div><h4><a href="/item">Opened whole</a></h4></div></div><div class="t-card-body"><p>Its content</p></div></article></div>
	<div data-control="a wide row on another site"><a class="t-wrow" href="https://example.com/record">Record</a></div>
	<div data-control="a notice with an action to a chat"><a class="t-notice t-notice--info t-notice--action" href="https://wa.me/520000000000">Write us</a></div>
	<div data-control="a button to a chat"><a class="t-btn t-btn--primary" href="https://wa.me/520000000000">Send</a></div>
	<div data-control="a phone with the shape of a text button"><a class="t-btn t-btn--text" href="tel:+520000000000">Call</a></div>
	<div data-control="a mail with the shape of a text button"><a class="t-btn t-btn--text" href="mailto:a@example.com">Write</a></div>

	<!-- A link of words that leaves the app keeps its menu -->
	<div data-words data-control="a text link to another site"><a class="t-link" href="https://example.com/terms">Terms</a></div>
	<div data-words data-control="a link inside a paragraph to another site"><p>Read the <a class="t-link t-link--inline" href="https://example.com/terms">terms</a>.</p></div>
	<div data-words data-control="a link of the footer to another site"><footer class="t-foot"><a href="//example.com">Site</a></footer></div>
	<div data-words data-control="a link of the small footer to a mail"><footer class="t-minifoot"><a href="mailto:a@example.com">Write</a></footer></div>
	<div data-words data-control="a plain link to another site"><a href="http://example.com">Plain</a></div>
	<div data-words data-control="a plain link to a phone"><a href="tel:+520000000000">Phone</a></div>

	<!-- What the product chose for one link -->
	<div data-content="a tab that keeps its menu"><div class="t-tabbar" style="--tabs:2"><a href="#a" data-hold="menu">Kept</a><a id="tab-beside" href="#a">Beside</a></div></div>
	<div data-content="a button that keeps its menu"><a class="t-btn t-btn--primary" href="#a" data-hold="menu">Kept</a></div>
	<div data-control="a card the product holds back"><a class="t-card--photo" href="#a" data-hold="none">Held</a></div>
	<div data-control="a phone the product holds back"><a class="t-btn t-btn--text" href="tel:+520000000000" data-hold="none">Held</a></div>
</div>
