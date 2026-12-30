import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { missingVersion } from './api';
import { notInstalled, outOfOrder, subject } from './changelog-order';
import { parseChangelog } from '../playground/manual/changelog';

const root = fileURLToPath(new URL('../../', import.meta.url));
const log = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');

/** The versions of the changelog, read as the manual reads them. */
const { versions: sections } = parseChangelog(log);

describe('the changelog of Telar', () => {
	it('gives every version the lists Added, Changed, Breaking and Deprecated, in that order, none of them empty', () => {
		for (const { title, lists } of sections) {
			expect(lists.map((list) => list.title), title).toEqual(['Added', 'Changed', 'Breaking', 'Deprecated']);
			for (const list of lists) expect(list.items.length, `${title} ${list.title}`).toBeGreaterThan(0);
		}
	});

	it('goes from the newest to the oldest, with v0.8.0 and v0.7.0, and what is not released yet on top', () => {
		const titles = sections.map((one) => one.title);
		expect(titles).toEqual(expect.arrayContaining(['v0.8.0', 'v0.7.0']));
		const versions = titles.filter((one) => one !== 'Unreleased');
		expect(versions).toEqual([...new Set(versions)].sort((a, b) => b.localeCompare(a, 'en', { numeric: true })));
		// Between a release and its first change there is nothing unreleased
		expect(titles.lastIndexOf('Unreleased')).toBeLessThanOrEqual(0);
	});

	it('has a section for every published version, from v0.1.0', () => {
		const tags = execFileSync('git', ['tag', '--list', 'v*'], { cwd: root, encoding: 'utf8' }).split('\n').filter((one) => /^v\d+\.\d+\.\d+$/.test(one));
		expect(tags).toContain('v0.1.0');
		const titles = sections.map((one) => one.title);
		expect(tags.filter((tag) => !titles.includes(tag))).toEqual([]);
	});

	it('speaks only of what a product installs, never of the manual or the repository', () => {
		expect(log.split('\n').filter(notInstalled)).toEqual([]);
		expect(['- La página Changes del manual muestra este archivo.', '- El repositorio es público.', '- Lo mide `tests/guard/api.test.ts`.'].filter((line) => !notInstalled(line))).toEqual([]);
		expect(notInstalled('  - Después: se dibuja con `popover="manual"`.')).toBe(false);
	});

	it('keeps together what it says of each component in what comes after v0.14.0', () => {
		const recent = sections.slice(0, sections.findIndex((one) => one.title === 'v0.14.0'));
		expect(recent.flatMap(({ title, lists }) => lists.flatMap((list) => outOfOrder(list.items.map((item) => item.text)).map((one) => `${title} ${list.title}: ${one}`)))).toEqual([]);
	});

	it('knows what an item is about, and tells one that is out of its place', () => {
		expect(['`Card.total`: x', 'La tarjeta (`t-card-foot`)', '`t-code-input is-ok`: x', '`t-row-b`: x', '`--motion-fast`: x', '`telar-check` encuentra `Field`', 'Licencia MIT'].map(subject)).toEqual(['Card', 'Card', 'CodeInput', 't-row', 'tokens', 'telar-check', '']);
		expect(outOfOrder(['`Card`: a', '`Sheet`: b', '`t-card`: c'])).toEqual(['Card goes before Sheet: `t-card`: c']);
		expect(outOfOrder(['Todo', '`Card`: a', '`t-card`: b', '`Sheet`: c', '`t-row`: d', '`--line`: e', '`telar-check`: f'])).toEqual([]);
	});

	it('says of each change and each break how it was, how it is now and what to check in a product', () => {
		const incomplete = sections.flatMap(({ title, lists }) =>
			lists
				.filter((list) => list.title === 'Changed' || list.title === 'Breaking')
				.flatMap((list) => list.items)
				.filter(({ text }) => !/^Nada( todavía)?\.$/.test(text))
				.filter(({ details }) => details.map((detail) => /^(Antes|Después|Revisa): \S/.exec(detail)?.[1]).join() !== 'Antes,Después,Revisa')
				.map(({ text }) => `${title}: ${text}`)
		);
		expect(incomplete).toEqual([]);
	});
});

describe('the removal of the floating button in v0.15.0', () => {
	it('is told under Breaking, with create in the header through actions of TabScreen', () => {
		// At the release `## Unreleased` takes the number of the version
		const release = sections.find((one) => one.title === 'v0.15.0') ?? sections.find((one) => one.title === 'Unreleased')!;
		const item = release.lists.find((list) => list.title === 'Breaking')!.items.find((one) => one.text.startsWith('`Fab`'));
		const told = [item?.text, ...(item?.details ?? [])].join(' ');
		for (const said of ['se quitó', 'cabecera', '`actions`', '`TabScreen`', '`fab`', 'telar/testing']) expect(told, said).toContain(said);
	});
});

describe('the heights of v0.16.0', () => {
	const release = sections.find((one) => one.title === 'v0.16.0') ?? sections.find((one) => one.title === 'Unreleased')!;
	const told = (start: string) => release.lists.find((list) => list.title === 'Changed')!.items.find((one) => one.text.startsWith(start))?.details ?? [];

	it.each([
		['Un campo mide lo mismo que un botón', ['52', '48'], ['48', '40'], ['4 más corto', '--size-control']],
		['En una computadora que se usa con ratón, los campos y los botones son más chicos', ['teléfono'], ['1024', '40', '32', 'su cabeza', 'con el dedo'], ['cabe más', '--size-control-small', '--size-control-bar']],
		['Un botón que se ve de menos de 44 se toca en 44', ['alto'], ['::before', '8'], ['::after']]
	])('are told: %s', (start, before, after, check) => {
		const details = told(start);
		for (const [at, words] of [before, after, check].entries()) for (const word of words) expect(details[at], word).toContain(word);
	});
});

describe('what v0.16.0 removes', () => {
	// At the release `## Unreleased` takes the number of the version
	const release = sections.find((one) => one.title === 'v0.16.0') ?? sections.find((one) => one.title === 'Unreleased')!;
	const told = (name: string) => {
		const item = release.lists.find((list) => list.title === 'Breaking')!.items.find((one) => one.text.startsWith(`\`${name}\``));
		return [item?.text, ...(item?.details ?? [])].join(' ');
	};

	it.each([
		['ActionSheet', ['se quitó', '`Sheet`', '`Menu`', 'Eliminar', '`actionSheet`', '@deducoder/telar/testing', '`telar-check`']],
		['t-actsheet', ['se quitó', '`Sheet`', '`telar-check`']],
		['HeadPill.actions', ['se quitó', '`children`', '`t-iconbtn t-iconbtn--plain`', '`Menu`', '`telar-check`']],
		['MultiChoice', ['se quitó', '`Choice`', '`multiple`', '`section`', '`telar-check`']],
		['OneChoice', ['se quitó', '`Choice`', '`null`', '`section`', '`telar-check`']],
		['OptionGroup.kind.rows', ['se quitó', '`Choice`', '`trailing`', '`reason`', '`detail`', '`telar-check`']],
		['PasswordField', ['se quitó', '`Field`', '`type="password"`', '`label`', '`null`', '`telar-check`']],
		['SecondLanguageList', ['se quitó', '`Field`', '`telar-check`']],
		['TextArea.invalid', ['se quitó', '`error`', '`submitted`', '`telar-check`']],
		['RangeField.type', ['`quantity`', '`number`', '`money`', '`percent`', '`date`', '`time`', 'obligatorio', '`telar-check`']],
		['RangeField.type.text', ['se quitó', '`telar-check`']],
		['RangeField.icon', ['se quitó', '`telar-check`']],
		['RangeField.start', ['texto', '`null`', '`telar-check`', 'variable']],
		['RangeField.end', ['texto', '`null`', '`telar-check`', 'variable']],
		['CodeDisplay', ['se quitó', '`QrCode`', '`CopyButton`', 'Nada reemplaza la tarjeta de recompensa', '`telar-check`']],
		['StampCard', ['se quitó', 'nada la reemplaza', '`telar-check`']],
		['WalletButton', ['se quitó', 'nada lo reemplaza', '`telar-check`']],
		['Scanner', ['se quitó', 'nada la reemplaza', '`jsqr`', '`telar-check`']],
		['t-qrgrid', ['se quitó', 'nada la reemplaza', '`telar-check`']],
		['t-qrtile', ['interna', '`QrCode`', '`telar-check`']],
		['Tracker', ['se quitó', '`Steps`', '`above`', '`telar-check`']],
		['PubHead', ['se quitó', 'nada la reemplaza', '`telar-check`']],
		['Notice.tone', ['ya no acepta', '`ok`', '`error`']],
		['Notice.tone.ok', ['`tone="success"`', '`telar-check`']],
		['Notice.tone.error', ['`tone="danger"`', '`telar-check`']],
		['t-notice--ok', ['`t-notice--success`', '`telar-check`']],
		['t-notice--error', ['`t-notice--danger`', '`telar-check`']],
		['Toast.tone.ok', ["`tone: 'success'`", '`telar-check`']],
		['Toast.tone.error', ["`tone: 'danger'`", '`telar-check`']],
		['OnThisPage.where', ['`breadcrumbs`', '`breadcrumbsLabel`', '`telar-check`']],
		['Card.fixed', ['se quitó', 'nada lo reemplaza', '`current`', 'contorno de acento', '`telar-check`']],
		['Card.summary', ['se quitó', '`children`', '`telar-check`']],
		['Card.total', ['se quitó', '`children`', 'class="t-total"', '`telar-check`']],
		['Card.totalLabel', ['`children`', '`telar-check`']],
		['Card.totalHelp', ['`children`', '`telar-check`']],
		['Card.time', ['`detail`', '`telar-check`']],
		['Card.end', ['`options`', '`status`', '`telar-check`']],
		['t-card--compact', ['`Card`', '`title`', '`telar-check`']],
		['t-card--sell', ['nada la reemplaza', 'v0.15.0', '`telar-check`']],
		['t-card--anil', ['nada la reemplaza', '`--tint-anil`', '`telar-check`']],
		['t-card-clip', ['nada la reemplaza', '`telar-check`']],
		['t-row--sell', ['nada la reemplaza', '`telar-check`']],
		['t-detail-price', ['nada la reemplaza', '`telar-check`']],
		['CardRow', ['se quitó', 'nada la reemplaza', '`PageDots`', '`telar-check`']],
		['OverviewCard', ['se quitó', '`Card`', '`Figures`', '`telar-check`']],
		['RemovedPlace.shape', ['ya no acepta', '`card`']],
		['RemovedPlace.shape.card', ['se quitó', 'nada lo reemplaza', '`telar-check`']],
		['t-removed-over', ['nada la reemplaza', '`telar-check`']],
		['SheetDelete', ['se quitó', '`Sheet`', '`Button`', '`block`', '`variant="text"`', '`danger`', '`disabledReason`', '`Dialog`', '`formaction`', '`telar-check`']],
		['t-sheet-delete', ['se quitó', '`t-btn-reason`', '`telar-check`']],
		['SidePanel.title', ['se quitó', '`header`', '`children`', '`footer`', '`Sheet`', '`Dialog`', '1024', '`telar-check`']],
		['SidePanel.time', ['se quitó', '`header`', '`telar-check`']],
		['SidePanel.optionsLabel', ['se quitó', '`header`', '`telar-check`']],
		['SidePanel.viewLabel', ['se quitó', '`Dialog`', '`width`', '`telar-check`']],
		['SidePanel.panelLabel', ['se quitó', '`Dialog`', '`width`', '`telar-check`']],
		['SidePanel.closeLabel', ['se quitó', '`header`', '`telar-check`']],
		['SidePanel.status', ['se quitó', '`header`', '`children`', '`telar-check`']],
		['SidePanel.actions', ['se quitó', '`footer`', '`t-decide`', '`telar-check`']],
		['SidePanel.busy', ['se quitó', 'nada lo reemplaza', 'no lo cierres', '`telar-check`']],
		['SidePanel.view', ['se quitó', '`Dialog`', '`width`', '`telar-check`']],
		['SidePanel.viewKey', ['se quitó', 'nada lo reemplaza', '`telar-check`']],
		['SidePanel.confirmation', ['se quitó', '`role="alertdialog"`', '`telar-check`']],
		['SidePanel.onoptions', ['se quitó', '`onclick`', '`telar-check`']],
		['SidePanel.onview', ['se quitó', '`onclick`', '`telar-check`']],
		['SidePanel.onclose', ['se quitó', '`onclick`', '`telar-check`']],
		['Sheet.doneLabel', ['se quitó', '`header`', '`children`', '`footer`', '`form`', '`done()`', '`telar-check`']],
		['Sheet.doneName', ['se quitó', '`aria-label`', '`telar-check`']],
		['Sheet.doneDisabled', ['se quitó', '`disabled`', '`telar-check`']],
		['Sheet.onsubmit', ['se quitó', '`onsubmit`', '`event.preventDefault()`', '`formaction`', '`busy`', '`telar-check`']],
		['Sheet.formaction', ['se quitó', '`action`', '`telar-check`']],
		['Sheet.formmethod', ['se quitó', '`method`', '`enctype="multipart/form-data"`', '`telar-check`']],
		['Sheet.headAction', ['se quitó', '`header`', '`telar-check`']],
		['Sheet.subtitle', ['se quitó', '`header`', '`telar-check`']],
		['Sheet.dirty', ['se quitó', '`beforeclose`', '`false`', '`Dialog`', '`role="alertdialog"`', '`telar-check`']],
		['Sheet.discardTitle', ['se quitó', '`Dialog`', '`telar-check`']],
		['Sheet.discardMessage', ['se quitó', '`Dialog`', '`telar-check`']],
		['Sheet.discardLabel', ['se quitó', '`Dialog`', '`footer`', '`telar-check`']],
		['Sheet.keepLabel', ['se quitó', '`Dialog`', '`footer`', '`telar-check`']],
		['Dialog.message', ['se quitó', '`header`', '`children`', '`footer`', '`role="alertdialog"`', '`telar-check`']],
		['Dialog.title', ['se quitó', '`header`', '`label`', '`telar-check`']],
		['Dialog.confirmLabel', ['se quitó', '`footer`', '`t-decide`', '`telar-check`']],
		['Dialog.cancelLabel', ['se quitó', '`footer`', '`t-decide`', '`telar-check`']],
		['Dialog.destructive', ['se quitó', '`variant="destructive"`', '`role="alertdialog"`', '`data-initial`', '`telar-check`']],
		['Dialog.onconfirm', ['se quitó', '`onclick`', '`open`', '`telar-check`']],
		['Dialog.oncancel', ['se quitó', '`onclick`', '`beforeclose`', '`telar-check`']],
		['Dialog.id', ['se quitó', '`t-dialog`', '`popover`', '`telar-check`']],
		['Dialog.formaction', ['se quitó', '`formaction`', '`form`', '`formnovalidate`', '`t-dialog`', '`telar-check`']],
		['Dialog.formmethod', ['se quitó', '`formmethod`', '`post`', '`telar-check`']]
	])('is told under Breaking for %s, with what to use instead', (name, words) => {
		for (const said of words) expect(told(name), said).toContain(said);
	});

	it('tells under Changed that a Sheet is no longer centered in a wide window, which has no name to look for', () => {
		const item = release.lists.find((list) => list.title === 'Changed')!.items.find((one) => one.text.startsWith('`Sheet`') && one.text.includes('ya no se centra'))!;
		for (const said of ['1024', '`Dialog`', '`telar-check`', '`t-sheet`']) expect(item.details.join(' '), said).toContain(said);
	});
});

describe('the version of package.json', () => {
	const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { version: string };

	it('fails when the changelog has no section for it, and names it', () => {
		expect(missingVersion('## Unreleased\n\n## v0.8.0\n', '0.9.0')).toBe('package.json is at v0.9.0 and CHANGELOG.md has no `## v0.9.0` section');
		expect(missingVersion('## v0.9.0\n', '0.9.0')).toBeUndefined();
	});

	it('has its section in the changelog today', () => {
		expect(missingVersion(log, version)).toBeUndefined();
	});
});
