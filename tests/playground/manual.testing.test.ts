// @vitest-environment node
import { describe, expect, it } from 'vitest';
import * as helpers from '../../testing/index.js';
import { all, drawn } from './server-drawn';

describe('the Testing page of the manual', () => {
	it('names every helper of @deducoder/telar/testing', () => {
		const named = all(drawn('testing'), '[data-helper]').map((one) => one.getAttribute('data-helper'));
		expect(named.sort()).toEqual(Object.keys(helpers).sort());
	});
});
