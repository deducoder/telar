// @vitest-environment node
import { describe, expect, it } from 'vitest';
import GroupLine from './pieces/GroupLine.svelte';
import { all, bodyOf } from './server-drawn';

describe('the gallery of Group and line', () => {
	// Fields are loose or in a Card: the gallery does not show them inside a group
	it('shows no field inside a group', () => {
		const gallery = bodyOf(GroupLine);
		expect(all(gallery, '.t-group').length).toBeGreaterThan(0);
		expect(all(gallery, '.t-group .t-field')).toHaveLength(0);
	});
});
