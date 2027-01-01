import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {validationSnapshot, phaseProtocol} from '../tools/release-support.mjs';
import {georgeSourceArchive, fomkyrSourceArchive} from '../tools/source-archives.mjs';
import {checkReleasePaths} from '../tools/release-scope.mjs';

test('private research stays out of Git, validation and source downloads', () => {
  checkReleasePaths(execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0'));
  const inputs = Object.keys(validationSnapshot());
  assert.ok(inputs.includes('fomkyr/src/kernel.c'));
  checkReleasePaths(inputs);
  for (const archive of [georgeSourceArchive, fomkyrSourceArchive]) {
    const paths = execFileSync('tar', ['-tzf', '-'], {
      input: archive(), encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
    }).trim().split('\n');
    assert.ok(paths.includes('fomkyr/src/kernel.c'));
    checkReleasePaths(paths);
  }
});

test('release guard catches nested tools and manuscripts', () => {
  for (const file of ['kircracker/src/tool.cpp', 'tools/refresh-kircracker-inventory.mjs',
      'web/local/data.json', 'web/private/results.zip', 'docs/notes.tex', 'web/proof.lean', 'fomkyr/research/notes.md',
      'web/sources/draft.pdf']) {
    assert.throws(() => checkReleasePaths([file]), /Private file/);
  }
  checkReleasePaths(['fomkyr/docs/ANICK.md', 'docs/benchmarks/fk6-0.6.4.pdf']);
});

test('old reports without protocol metadata cannot match current release evidence', () => {
  const current = {schema: 2, appVersion: '0.7.7', previousEngine: {directory: 'saved'}};
  for (const old of [undefined, null, 'legacy', []]) {
    assert.equal(phaseProtocol(old, 'matrix'), null);
    assert.notDeepEqual(phaseProtocol(old, 'matrix'), phaseProtocol(current, 'matrix'));
  }
  assert.deepEqual(phaseProtocol(current, 'matrix'), {schema: 2, appVersion: '0.7.7'});
  assert.deepEqual(phaseProtocol(current, 'upgrade'), current);
  assert.equal(current.previousEngine.directory, 'saved');
});
