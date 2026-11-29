// Sets the saved mode on <html> before the first paint. Load it as a plain script in the <head>:
// <script src="…/theme-boot.js" data-storage-key="the same storageKey as Theme"></script>
(function () {
	try {
		var script = document.currentScript;
		var key = script && script.getAttribute('data-storage-key');
		if (!key) return;
		var saved = localStorage.getItem(key);
		if (saved === 'light' || saved === 'dark') document.documentElement.setAttribute('data-theme', saved);
	} catch (error) {
		// With no storage there is no choice: the mode is left to the system
	}
})();
