import test from '@ava/test';

import {fixture} from '../helpers/exec.js';

const extractOrder = output => output
	.split('\n')
	.map(line => line.trim().match(/.+ › (alpha|bravo|charlie|delta)$/)?.[1])
	.filter(Boolean);

test('shuffles test files reproducibly with a seed', async t => {
	const first = await fixture(['--serial', '--seed=issue-595']);
	const second = await fixture(['--serial', '--seed=issue-595']);
	const third = await fixture(['--serial', '--seed=another-seed']);

	const firstOrder = extractOrder(first.stdout);

	t.deepEqual(firstOrder, extractOrder(second.stdout));
	t.notDeepEqual(firstOrder, extractOrder(third.stdout));
	t.regex(first.stdout, /Shuffled test files with seed: issue-595/);
});

test('shuffles test files without an explicit seed', async t => {
	const result = await fixture(['--serial', '--shuffle']);

	t.regex(result.stdout, /Shuffled test files with seed: [a-f\d]{16}/);
	t.deepEqual(extractOrder(result.stdout).toSorted(), ['alpha', 'bravo', 'charlie', 'delta']);
});
