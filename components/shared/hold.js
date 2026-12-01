// Stops the menu of a link held with a finger on the controls of the app, for the browsers that open it from `contextmenu` (Chrome of
// Android); Safari of an iPhone is stopped by telar.css alone. Which links are controls is said by telar.css too, with `--t-hold:none`.
// The right click of a computer and the keyboard are left as they were. It also listens to `touchstart` on the whole document, passive:
// Safari of an iPhone shows `:active`, the pressed state of every control, only under an element that listens to it. Telar's components
// import it; a product that uses only the styles loads it once: <script src="…/hold.js" defer></script>
(function () {
	if (typeof document === 'undefined' || document.__telarHold) return;
	document.__telarHold = true;
	var pointer = '';
	document.addEventListener('pointerdown', function (event) { pointer = event.pointerType; }, true);
	document.addEventListener('keydown', function () { pointer = ''; }, true);
	document.addEventListener('touchstart', function () {}, { passive: true });
	document.addEventListener(
		'contextmenu',
		function (event) {
			// A browser whose event does not say which pointer it came from is read from the last thing done
			if ((event.pointerType === undefined ? pointer : event.pointerType) !== 'touch') return;
			var link = event.target && event.target.closest && event.target.closest('a[href]');
			if (link && getComputedStyle(link).getPropertyValue('--t-hold').trim() === 'none') event.preventDefault();
		},
		true
	);
})();
