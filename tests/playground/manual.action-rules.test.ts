import { describe, expect, it } from 'vitest';
import rules from './action-rules.json';

const pages = import.meta.glob('./manual/docs/*.ts', { eager: true, import: 'docs' });

const plain = (markup: string) => markup.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
/** Every text of a page, wherever it is. */
const textsOf = (part: unknown): string[] => (typeof part === 'string' ? [plain(part)] : part && typeof part === 'object' ? Object.values(part).flatMap(textsOf) : []);

describe('the rules that the pages of actions and inputs had before their example to try', () => {
	it.each(Object.entries(rules))('are all in %s', (path, had) => {
		const now = textsOf(pages[`./manual/docs/${path.split('/').pop()}.ts`]);
		expect(had.length).toBeGreaterThan(2);
		expect(had.filter((rule) => !now.some((text) => text.includes(rule)))).toEqual([]);
	});
});
