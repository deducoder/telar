import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const here = fileURLToPath(new URL('.', import.meta.url));

describe('telar.css pieces from the canvas', () => {
	const css = readFileSync(join(here, 'telar.css'), 'utf8');
	const scopes: Record<string, unknown> = JSON.parse(readFileSync(join(here, 'pieces.json'), 'utf8'));
	const expected = Object.keys(scopes);
	// What goes between the parentheses of a view transition pseudo-element names a transition and its classes, not a class of the page
	const pieces = css.replace(/::view-transition-[a-z-]+\([^)]*\)/g, '');
	const found = [...new Set([...pieces.matchAll(/\.(t-[a-z0-9_-]*[a-z0-9])/g)].map((match) => match[1]))].sort();

	it('has no solid icon button, removed in v0.11.0: a large primary icon button is the one', () => {
		expect(css).not.toContain('t-iconbtn--solid');
	});

	it('gives a field inside a group no style of its own, removed in v0.11.0: a field goes loose or in a card', () => {
		expect(css).not.toContain('.t-group>.t-field');
	});

	it('stacks rows and cards 8 apart with a class, at the full width of the column and with no margin of its own', () => {
		expect(css).toContain('.t-stack{display:flex;flex-direction:column;gap:8px;margin:0;min-width:0}');
	});

	it('keeps the second line of a row in one line that ends in an ellipsis with a class', () => {
		expect(css).toContain('.t-row--fixed small{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}');
	});

	it('lays small QR tiles two per row, centered and 16 apart, each with its name 8 under it, with a class', () => {
		expect(css).toContain('.t-qrgrid{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;margin:0;padding:0}');
		expect(css).toContain('.t-qrgrid>figure{display:flex;flex-direction:column;align-items:center;gap:8px;width:160px;margin:0}');
		expect(css).toContain('.t-qrgrid figcaption{max-width:100%;font:400 15px/22px var(--font-text);color:var(--text);text-align:center;overflow-wrap:anywhere}');
	});

	it('has the same .t-* pieces as the canvas', () => {
		expect(found).toEqual(expected);
	});

	it('says of each piece whether it is public or internal, and names the one that does not', () => {
		const missing = found.filter((name) => !(name in scopes));
		expect(missing, `in telar.css but not in pieces.json: ${missing.join(', ')}`).toEqual([]);
		const unsaid = expected.filter((name) => scopes[name] !== 'public' && scopes[name] !== 'internal');
		expect(unsaid, `in pieces.json without public or internal: ${unsaid.join(', ')}`).toEqual([]);
		expect(Object.values(scopes).filter((scope) => scope === 'public').length).toBeGreaterThan(0);
		expect(Object.values(scopes).filter((scope) => scope === 'internal').length).toBeGreaterThan(0);
	});

	it('has no action fixed at the bottom of a sheet: the rule of 05b Sheets is the check in its head', () => {
		expect(css).not.toMatch(/\.t-sheet(--stage)?>(form>)?\.t-btn--primary/);
		expect(css).not.toMatch(/:has\(\+\.t-btn--primary\)/);
	});

	it('anchors the veil, the sheet, the action sheet and the dialog to the window, the dialog above the sheet', () => {
		for (const piece of ['.t-veil', '.t-sheet', '.t-actsheet', '.t-dialog']) {
			const rule = css.match(new RegExp(`(^|\\n)\\${piece}\\{[^}]*\\}`));
			expect(rule?.[0], piece).toContain('position:fixed');
		}
		expect(css).toContain('.t-veil,.t-sheet,.t-actsheet{z-index:var(--z-sheet)}');
		expect(css).toContain('.t-veil:has(+.t-dialog),.t-dialog{z-index:var(--z-dialog,calc(var(--z-sheet,3) + 1))}');
		expect(css).toContain('--z-sheet:3');
	});

	it('puts the toast above every layer and the fixed bars below them, each on a level a product can change', () => {
		expect(css).toContain(':root{--z-bar:2;--z-sheet:3}');
		expect(css).toContain('.t-toast{z-index:var(--z-toast,calc(var(--z-dialog,calc(var(--z-sheet,3) + 1)) + 1))}');
		expect(css).toContain('.t-float-in,.t-sumbar-wrap{z-index:var(--z-bar)}');
		expect(css).not.toMatch(/\.t-(float-in|sumbar-wrap)\{[^}]*z-index:\d/);
	});

	it('keeps a pulled-up sheet and action sheet without a straight cut on a phone', () => {
		expect(css).toContain(
			'@media (max-width:1023px){\n.t-sheet::after,.t-actsheet::after{content:"";position:absolute;left:0;right:0;top:calc(100% - 1px);height:100%;background:inherit;pointer-events:none}\n}'
		);
	});

	// The tests of behavior run in one theme, so what dark draws apart from its tokens is checked here, rule by rule: it is set
	// in each of the four places of a mode, beside the color scheme, and the pieces read it from there
	it('draws in dark apart from the tokens only its color scheme, the QR tile without its outline, the outlines of dialog and sheets and how the band of a time paints its numbers', () => {
		const light = 'color-scheme:light;--t-qr-outline:inset 0 0 0 1px var(--line);--t-dark-outline:none;--t-band-blend:lighten}';
		const dark = 'color-scheme:dark;--t-qr-outline:none;--t-dark-outline:inset 0 0 0 1px var(--line);--t-band-blend:darken}';
		expect(css).toContain(`.telar{background:var(--surface);color:var(--text);${light}`);
		expect(css).toContain(`.telar[data-theme="dark"]{${dark}`);
		expect(css).toContain(`.telar[data-theme="light"]{${light}`);
		expect(css).toContain(`[data-theme="dark"] .telar:not([data-theme]){${dark}`);
		expect(css).toContain(`@media (prefers-color-scheme:dark){.telar:not([data-theme]):not([data-theme] *){${dark}}`);
		expect(css).toContain(`[data-theme="dark"] [data-theme="light"] .telar:not([data-theme]){${light}`);
		expect(css.match(/\.telar\[data-theme="dark"\][^{]*\{[^}]*\}/g)).toEqual([`.telar[data-theme="dark"]{${dark}`]);
		expect(css).toContain('.t-times::after{background:var(--accent);mix-blend-mode:var(--t-band-blend)}');
		expect(css).toContain('.t-qrtile{box-shadow:var(--t-qr-outline)}');
		expect(css).toContain('.t-dialog{box-shadow:var(--t-dark-outline)}');
		expect(css).toContain('@media (min-width:1024px){:is(.t-sheet,.t-actsheet){box-shadow:var(--t-dark-outline)}}');
	});

	it('gives a .telar with no data-theme of its own the color scheme of the nearest ancestor with a mode, else of the system, in the places of tokens.css', () => {
		expect(css).toContain('[data-theme="dark"] .telar:not([data-theme]){color-scheme:dark;');
		expect(css).toContain('@media (prefers-color-scheme:dark){.telar:not([data-theme]):not([data-theme] *){color-scheme:dark;');
		expect(css).toContain('[data-theme="dark"] [data-theme="light"] .telar:not([data-theme]){color-scheme:light;');
	});

	it('keeps the dark outline only on the dialog and on the sheets of desktop', () => {
		expect(css).toContain('.t-dialog{box-shadow:var(--t-dark-outline)}');
		expect(css).toContain('@media (min-width:1024px){:is(.t-sheet,.t-actsheet){box-shadow:var(--t-dark-outline)}}');
		expect(css).not.toContain('::after{box-shadow');
	});

	it('keeps the bars of a tab screen 24 from the bottom, just above the home bar of an iPhone, and 24 above the toolbar of Safari on the iPhone', () => {
		expect(css).toContain('.t-tabbar-wrap{position:fixed;left:max(16px,calc(50% - 224px - var(--t-page-bar,0px) / 2));right:max(16px + var(--t-page-bar,0px),calc(50% - 224px + var(--t-page-bar,0px) / 2));bottom:max(24px,env(safe-area-inset-bottom,0px));');
		expect(css).toContain('.t-screen:has(>.t-tabbar-wrap)>.t-sumbar-wrap{bottom:calc(80px + max(24px,env(safe-area-inset-bottom,0px)))}');
		expect(css).toContain('calc(var(--t-clear) + max(24px,env(safe-area-inset-bottom,0px)))');
		expect(css).toContain('@supports (-webkit-touch-callout:none){@media (display-mode:browser){.t-tabbar-wrap{bottom:max(8px,env(safe-area-inset-bottom,0px))}.t-screen:has(>.t-tabbar-wrap)>.t-sumbar-wrap{bottom:calc(80px + max(8px,env(safe-area-inset-bottom,0px)))}.t-screen-body{padding-bottom:calc(var(--t-clear) + max(8px,env(safe-area-inset-bottom,0px)))}}}');
	});

	it('keeps the summary bar of a screen with no tabs on the line of the tab bar, in Safari on the iPhone too', () => {
		expect(css).toContain('.t-screen>.t-sumbar-wrap{left:max(16px,calc(50% - 224px - var(--t-page-bar,0px) / 2));right:max(16px + var(--t-page-bar,0px),calc(50% - 224px + var(--t-page-bar,0px) / 2));bottom:max(24px,env(safe-area-inset-bottom,0px))}');
		expect(css).toContain('@supports (-webkit-touch-callout:none){@media (display-mode:browser){.t-screen>.t-sumbar-wrap{bottom:max(8px,env(safe-area-inset-bottom,0px))}html:has(.t-screen>.t-sumbar-wrap){scroll-padding-bottom:calc(120px + var(--t-above,0px) + max(8px,env(safe-area-inset-bottom,0px)))}}}');
	});

	it('counts what the summary bar carries in the room of the content and of the focus, in Safari on the iPhone too, and only on its own screen', () => {
		expect(css).toContain('.t-screen{--t-clear:0px;--t-above:0px;');
		expect(css).toContain('html:has(.t-screen>.t-sumbar-wrap>:not([hidden])~.t-sumbar),.t-screen:has(>.t-sumbar-wrap>:not([hidden])~.t-sumbar){--t-above:72px}');
		// The four of the focus: with and without tabs, each with the 24 of the page and the 8 of Safari on the iPhone
		for (const room of ['120px', '200px']) for (const foot of ['24px', '8px']) expect(css).toMatch(new RegExp(`html:has\\(\\.t-screen>\\.t-[a-z-]+\\)(?::has\\(\\.t-screen>\\.t-sumbar-wrap\\))?\\{scroll-padding-bottom:calc\\(${room} \\+ var\\(--t-above,0px\\) \\+ max\\(${foot},`));
	});

	it('slides a row of pills that do not fit from edge to edge, keeping the margin of the page for its first and last pills', () => {
		expect(css).toContain('.t-pills--scroll{display:flex;gap:8px;margin-inline:-16px;padding-inline:16px;overflow-x:auto;scroll-padding-inline:16px;scrollbar-width:none;overscroll-behavior-x:contain}');
		expect(css).toContain('.t-pills--scroll>.t-pill{flex:none}');
		expect(css).toContain('.t-pills--follow{position:sticky;top:0;z-index:1;padding-block:8px;background:var(--surface)}');
		expect(css).toContain('a:is(.t-iconbtn,.t-pill){text-decoration:none}');
	});

	it('puts the two actions of a page in one pill, each half answering on its own over its veil, and cuts a long title before it', () => {
		expect(css).toContain('.t-pagehead--tab>h1{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}');
		expect(css).toContain('.t-headpill{display:flex;align-items:center;flex:none;border-radius:var(--radius-pill);background:color-mix(in srgb,var(--text) 5%,transparent)}');
		expect(css).toContain('.t-headpill>.t-iconbtn,.t-headpill>*>.t-iconbtn{width:48px}');
		expect(css).toContain('.t-headpill>.t-iconbtn:first-child,.t-headpill>:first-child>.t-iconbtn{padding-left:4px}');
		expect(css).toContain('.t-headpill>.t-iconbtn:not(:first-child),.t-headpill>:not(:first-child)>.t-iconbtn{padding-right:4px}');
	});

	it('lays selling cards in a grid of two equal columns 16 apart, with the name in the sans of the text', () => {
		expect(css).toContain('.t-cardgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}');
		expect(css).toContain('.t-card--photo>h4{margin:14px 14px 0;font:500 16px/24px var(--font-text)}');
		expect(css).toContain('.t-card--sell{padding:8px}');
		expect(css).toContain('.t-card--feature{flex:none;width:calc((100% - 16px) / 2 * 1.5)}');
		expect(css).toContain('.t-card--side>.t-card-ph{flex:none;width:136px}');
		expect(css).toContain('.t-card--side-sm>.t-card-ph{width:88px}');
		expect(css).toContain('.t-card-plate{position:absolute;left:16px;right:16px;bottom:16px;padding:8px;border-radius:calc(var(--radius-block) - 16px);background:var(--surface-alt)}');
	});

	it('slides a full-width row one card at a time and draws its position dots under it', () => {
		expect(css).toContain('.t-cardrow.t-cardrow--full{gap:32px;scroll-snap-stop:always}');
		expect(css).toContain('.t-dots>span[aria-current="true"]{background:var(--text);clip-path:inset(0 0 0 0 round 4px)}');
		expect(css).toContain('.t-dots>span[aria-current="true"]~span{translate:12px 0}');
		expect(css).toContain('@media (prefers-reduced-motion:reduce){.t-dots>span{transition:none}}');
	});

	it('tints the circle of a status screen with the tone of its status', () => {
		expect(css).toContain('.t-statehead--muted>.ico{background:color-mix(in srgb,var(--text) 5%,transparent);color:var(--text-muted)}');
		for (const tone of ['info', 'warning', 'success', 'danger']) expect(css).toContain(`.t-statehead--${tone}>.ico{background:color-mix(in srgb,var(--${tone}) 12%,transparent);color:var(--${tone})}`);
	});

	it('tints the badge of each tone, info too', () => {
		for (const tone of ['success', 'info', 'warning', 'danger']) expect(css).toContain(`.t-badge--${tone}{background:color-mix(in srgb,var(--${tone}) 12%,var(--surface));color:var(--${tone})}`);
	});

	it('puts the status of a detail sheet in its head and frames its content with 24 above and below', () => {
		expect(css).toContain('.t-sheet-head>div>span{font:400 13px/18px var(--font-text);color:var(--text-muted)}');
		expect(css).toContain('.t-sheet-sub{display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap}');
		expect(css).toContain('.t-sheet--detail>.t-sheet-head{margin-bottom:8px}');
	});

	it('lines up a text button with the text of the block it acts on, at the height of a button', () => {
		expect(css).toContain('.t-btn--flush{width:fit-content;padding-inline:20px;align-self:flex-start}');
	});

	it('centers a text button that stands alone at the end of the content, in a block or in a column', () => {
		expect(css).toContain('.t-btn--center{display:flex;width:fit-content;margin-inline:auto;align-self:center}');
	});

	it('shows the price of a detail large in the text type with tabular figures', () => {
		expect(css).toContain('.t-detail-price b{font:500 24px/32px var(--font-text);font-variant-numeric:tabular-nums;color:var(--text)}');
	});

	it('strikes the former price beside the price of a detail, smaller and secondary, with its discount after it', () => {
		expect(css).toContain('.t-detail-price s{font:400 15px/22px var(--font-text);font-variant-numeric:tabular-nums;color:var(--text-muted);text-decoration:line-through}');
	});

	it('drops the discount of a detail price below when the row is narrow, never cutting a price', () => {
		expect(css).toContain('.t-detail-price{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:0;font-variant-numeric:tabular-nums}');
		expect(css).toContain('.t-detail-price>*{white-space:nowrap}');
	});

	it('dims a line item that ran out with its stepper', () => {
		expect(css).toContain('.t-li.is-off>.t-img,.t-li.is-off .t-li-r,.t-li.is-off .t-stepper{opacity:.5}');
		expect(css).toContain('.t-li.is-off .t-stepper button:disabled{color:var(--text-muted)}');
	});

	it('puts an action of a field on the line of its label with its letters at the edge of the field', () => {
		expect(css).toContain('.t-label-row{display:flex;align-items:center;justify-content:space-between;gap:8px}');
		expect(css).toContain('.t-label-row>.t-btn--text{min-height:36px;margin-block:-8px}');
		expect(css).toContain('.t-field:has(>.t-label-row>.t-btn){gap:12px}');
	});

	it('keeps the icon button of a card head inside the card', () => {
		expect(css).toContain('.t-card-head>.t-iconbtn{margin:0}');
	});

	it('reads a place small and puts its two actions under it as a pair of small tertiaries, 12 below', () => {
		expect(css).toContain('.t-place{display:flex;flex-direction:column;gap:12px}');
		expect(css).toContain('.t-place-text{display:flex;flex-direction:column;font:400 15px/22px var(--font-text)}');
		expect(css).toContain('.t-place-text>small{font:400 13px/18px var(--font-text);color:var(--text-muted)}');
		expect(css).toContain('.t-place>.t-decide{padding-top:0}');
	});

	it('opens a confirmation dialog as a popover without JavaScript, with the box of the dialog over the veil', () => {
		expect(css).toContain('.t-dialog[popover]{bottom:auto;width:auto;height:auto;border:0;overflow:visible;color:inherit}');
		expect(css).toContain('.t-dialog[popover]:not(:popover-open){display:none}');
		expect(css).toContain('.t-dialog[popover]::backdrop{background:var(--veil)}');
	});

	it('puts delete at the end of a sheet, 24 under what is above it, with its reason centered under it', () => {
		expect(css).toContain('.t-sheet-delete{display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:8px}');
		expect(css).toContain('.t-sheet-delete>.t-help{text-align:center;justify-content:center}');
	});

	it('draws the overview card with its name in sans and its figures sharing its width, each under its label and never narrower than what it says', () => {
		expect(css).toContain(':is(.t-card--compact,.t-card--overview) .t-card-head h4{font:500 16px/22px var(--font-text)}');
		expect(css).toContain('.t-figs{display:flex;flex-wrap:wrap;gap:16px;margin:0}');
		expect(css).toContain('.t-figs>div{flex:1 1 0;display:flex;flex-direction:column;gap:4px;min-width:min-content}');
		expect(css).toContain('.t-figs dd{margin:auto 0 0;font:500 24px/32px var(--font-text);color:var(--text);font-variant-numeric:tabular-nums;white-space:nowrap}');
	});

	it('draws the date and the time fields like any other input, which Safari on the iPhone does not do on its own', () => {
		expect(css).toContain('.t-input[type="date"]{-webkit-appearance:none;appearance:none;display:flex;align-items:center;text-align:left}');
		expect(css).toContain('.t-input[type="time"]{-webkit-appearance:none;appearance:none;display:flex;align-items:center;text-align:left}');
		expect(css).toContain('.t-input[type="date"]::-webkit-date-and-time-value{text-align:left;min-height:24px}');
		expect(css).toContain('.t-input[type="time"]::-webkit-date-and-time-value{text-align:left;min-height:24px}');
		expect(css).toContain('.t-range input:is([type="time"],[type="date"]){-webkit-appearance:none;appearance:none;display:flex;align-items:center;max-width:100%;text-align:left}');
		expect(css).toContain('.t-range input[type="time"]::-webkit-date-and-time-value{text-align:left;min-height:24px}');
	});

	it('draws the separator of the menu and of the action sheet with one rule, as the canvas does from v103', () => {
		expect(css).toContain('.t-menu hr,.t-actsheet hr{margin:4px 0;border:0;border-top:1px solid var(--line)}');
	});

	it('has what the canvas added in v108: radio state by aria-checked and the sliding segmented indicator', () => {
		expect(expected).toContain('t-seg-ind');
		expect(css).toContain('.t-tile:is([aria-pressed="true"],[aria-checked="true"])');
		expect(css).toContain('.t-swatch:is([aria-pressed="true"],[aria-checked="true"])');
		expect(css).toContain('button[aria-checked="true"]');
		expect(css).toContain('transition:transform var(--motion-slide) var(--ease-out)');
		expect(css).toContain('.t-tabbar-ind,.t-seg-ind{transition:none}');
	});

	it('has the top bar of 10 Docs: 64 high, 56 when compact, with the search as a pill of 280', () => {
		for (const name of ['t-topbar', 't-topbar-brand', 't-topbar--compact', 't-search']) expect(expected).toContain(name);
		expect(css).toContain('.t-topbar{display:flex;align-items:center;gap:12px;height:64px;padding:0 24px;');
		expect(css).toContain('.t-topbar--compact{height:56px;gap:4px;padding:0 8px}');
		expect(css).toMatch(/\.t-search\{display:flex;align-items:center;gap:8px;width:280px;height:44px;[^}]*border-radius:var\(--radius-pill\)/);
	});

	it('has what the canvas added in v111: one transparent input over the code boxes', () => {
		expect(css).toContain('.t-code-input{position:relative;');
		expect(css).toMatch(/\.t-code-input>input\{position:absolute;inset:0;[^}]*opacity:0;font-size:16px;/);
	});

	it('has what the canvas added in v113: the upload image fills its box and is cropped by the stylesheet', () => {
		expect(css).toContain('.t-upload .img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}');
	});

	it('has what the canvas added in v114: the float-in that shows the back when the page head scrolls away', () => {
		expect(expected).toContain('t-float-in');
		expect(css).toContain('.t-float-in{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:16px;opacity:0;visibility:hidden;');
		expect(css).toContain('.t-float-in.is-on{opacity:1;visibility:visible;');
		expect(css).toContain('.t-header--float.t-float-in{right:16px}');
	});

	it('has what the canvas added in v115: the summary bar placement and the screen-reader-only class', () => {
		for (const piece of ['t-sumbar-wrap', 't-sumbar-wrap--tabs', 't-vh']) expect(expected, piece).toContain(piece);
		expect(css).toContain('.t-sumbar-wrap{position:fixed;left:16px;right:calc(16px + var(--t-page-bar,0px));bottom:calc(24px + env(safe-area-inset-bottom,0px))}');
		expect(css).toContain('.t-sumbar-wrap--tabs{bottom:calc(104px + env(safe-area-inset-bottom,0px))}');
		expect(css).toContain('.t-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}');
	});

	it('has no floating button, removed in v0.15.0: create lives in the header', () => {
		expect(css).not.toContain('t-fab');
		expect(expected.filter((name) => name.startsWith('t-fab'))).toEqual([]);
	});

	it('has what the canvas added in v117: the failed image color and the skeleton that covers a loading image', () => {
		expect(expected).toContain('t-img--failed');
		expect(css).toContain('.t-img--failed{color:var(--danger)}');
		expect(css).toContain('.t-imgwrap>.t-skel{position:absolute;inset:0}');
	});

	it('has what the canvas added in v118: the camera fills the scanner', () => {
		expect(css).toContain('.t-scanner>.cam{position:absolute;inset:0}');
		expect(css).toContain('.t-scanner>.cam>video{display:block;width:100%;height:100%;object-fit:cover}');
	});

	it('has what the canvas added in v104 to v106: the field stepper, the tab page head and one row measure in a group', () => {
		for (const piece of ['t-stepper--field', 't-pagehead--tab']) {
			expect(expected, piece).toContain(piece);
			expect(css, piece).toContain(`.${piece}`);
		}
		expect(css).toContain('.t-stepper--field.is-error{box-shadow:inset 0 0 0 1px var(--danger)}');
		expect(css).toContain('.t-group:has(>.t-line,>.t-dl){padding:4px 8px}');
		expect(css).toContain('.t-group>.t-line{padding:12px 8px;min-height:48px}');
		expect(css).not.toContain('.t-group>.t-line{padding:0 8px}');
		expect(css).toMatch(/\.t-dl-row\{[^}]*font:400 16px\/24px var\(--font-text\)/);
	});

	it('lists the pieces the canvas added in v99: the Upload overlay and menu, and the tab bar count and wide version', () => {
		for (const piece of ['t-upload-ov', 't-upload-wrap', 't-upload-wrap--center', 't-tabbar-badge', 't-tabbar--wide']) {
			expect(expected, piece).toContain(piece);
			expect(css, piece).toContain(`.${piece}`);
		}
	});
	it('has what the canvas added in v125: the shared grip, the editable list and the rows that sort and open', () => {
		for (const piece of ['t-grip', 't-srow', 't-rep', 't-rep-row']) {
			expect(expected, piece).toContain(piece);
			expect(css, piece).toContain(`.${piece}`);
		}
		expect(css).toMatch(/\.t-grip\{[^}]*width:44px;height:44px;[^}]*color:var\(--text-muted\)/);
		expect(css).toContain('.t-dl>.t-srow{');
		expect(css).toContain('.t-srow>.t-dl-row{flex:1;');
		expect(css).toContain('.t-dl-row>.t-ico{width:20px;height:20px;margin-left:auto;');
		expect(css).toContain('.t-ident--logo .t-ident-img,.t-upload--round .img{background:var(--surface-alt)}');
		expect(css).toMatch(/\.t-rep-row>\.t-affix\{[^}]*width:96px/);
		expect(css).toContain('.t-rep>.t-help--error{');
		// Its add button is no longer a full-width secondary: it is the add button of Telar (t-add), centered under the list
		expect(css).not.toContain('.t-rep>.t-btn{width:100%;');
	});

	it('has the place of the notice under the title of a flow screen, 8 under what is above it, apart from the letter of the subtitle', () => {
		expect(scopes['t-flow-notice']).toBe('public');
		expect(css).toContain('.t-flow-notice{margin-top:8px}');
		expect(css).toContain('.t-flow-head>p{margin:8px 0 0;');
		expect(css).not.toMatch(/\.t-flow-head p\{/);
	});

});

/** Product names and terms of the domain of a product. Telar carries none of them. It grows when a product's domain is decided. */
const vocabulary = ['mesa', 'periplo', 'pedido', 'platillo', 'comanda', 'mesero', 'cocina', 'propina', 'carta'];

function vocabularyIn(css: string): string[] {
	return vocabulary.filter((term) => new RegExp(`(?<![\\p{L}\\p{N}])${term}(?![\\p{L}\\p{N}])`, 'iu').test(css));
}

describe('telar.css free of any product vocabulary', () => {
	it('names no product and no term of its domain', () => {
		expect(vocabularyIn(readFileSync(join(here, 'telar.css'), 'utf8'))).toEqual([]);
	});

	it('finds a product name in a class', () => {
		expect(vocabularyIn('.t-mesa-card { color: var(--text); }')).toEqual(['mesa']);
	});

	it('finds a term of the domain in a variable', () => {
		expect(vocabularyIn('.telar { --propina-line: var(--line); }')).toEqual(['propina']);
	});

	it('finds a term in a comment, whatever its case', () => {
		expect(vocabularyIn('/* ported from Periplo, ver el Pedido */')).toEqual(['periplo', 'pedido']);
	});

	it('passes a stylesheet with no name or term of the list', () => {
		expect(vocabularyIn('.t-menu { border: 1px solid var(--line); order: 2; }')).toEqual([]);
	});
});
