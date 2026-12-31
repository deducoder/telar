// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { STATUS_SYMBOLS, type Status } from '../../components/shared/status';
import { all, drawn } from './server-drawn';

const ORDER: Status[] = ['done', 'running', 'waiting', 'scheduled', 'paused', 'failed', 'attention', 'disabled'];

describe('the manual shows every status with its symbol (TELAR-322)', () => {
	it('Statuses lists the eight symbols and says which are drawn with the same stroke', () => {
		const rows = all(drawn('statuses'), 'section[data-section="status-symbols"] li[data-status]').map((item) => ({ status: item.dataset.status, source: item.dataset.source, path: item.querySelector('svg > *')!.outerHTML }));
		expect(rows.map((row) => row.status)).toEqual(ORDER);
		for (const row of rows) expect(row.source, row.status).toBe(STATUS_SYMBOLS[row.status as Status].source);
		expect(rows.filter((row) => row.source === 'drawn').map((row) => row.status)).toEqual(['running', 'waiting', 'paused']);
	});

	it('Iconography no longer tells the statuses and links to their page', () => {
		const page = drawn('iconography');
		expect(all(page, ':is([data-status], li[data-tone], [data-section="status-symbols"])')).toHaveLength(0);
		expect(all(page, 'section[data-section="rules"] .see a[href*="doc=foundations/statuses"]')).toHaveLength(1);
	});
});
