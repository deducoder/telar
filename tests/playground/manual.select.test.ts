import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exampleOfDemo } from './manual/code';

const folder = new URL('./manual/docs/select/', import.meta.url);

describe('the code that the page of Select gives to copy', () => {
	it.each(readdirSync(folder).filter((file) => file.endsWith('.svelte')))('has in %s everything it uses, with no file of the manual', (file) => {
		const source = readFileSync(new URL(file, folder), 'utf8');
		const own = [...source.matchAll(/^\timport .* from '(.*)'/gm)].map(([, from]) => from).filter((from) => !from.includes('/components/'));
		expect(own).toEqual([]);
		expect(exampleOfDemo(source, file).svelte).toContain("import Select from '@deducoder/telar/components/Select.svelte'");
	});
});
