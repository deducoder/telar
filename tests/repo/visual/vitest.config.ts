import { fileURLToPath } from 'node:url';
import { defineConfig, mergeConfig } from 'vitest/config';
import base from '../../../vitest.config';

// The comparison of the captures runs apart from `npm test`: the approved ones are of the browser and the system of one
// Docker image, and anywhere else it would fail with nothing changed. `include` names only its file
export default mergeConfig(
	base,
	defineConfig({
		root: fileURLToPath(new URL('../../../', import.meta.url)),
		test: { include: ['tests/repo/visual/pieces.visual.ts'] }
	})
);
