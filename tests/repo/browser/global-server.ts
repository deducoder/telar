import type { TestProject } from 'vitest/node';
import { startHarnessServer } from './server';

declare module 'vitest' {
	export interface ProvidedContext {
		/** The address of the one Vite server of the run, shared by every test file. */
		harnessUrl: string;
		/** Where that server keeps its bundled dependencies. */
		harnessCache: string;
	}
}

/** One server for the whole run: each file of tests used to start its own and bundle the dependencies again. */
export default async function setup(project: TestProject) {
	const server = await startHarnessServer();
	project.provide('harnessUrl', server.url);
	project.provide('harnessCache', server.cacheDir);
	return () => server.close();
}
