import test from 'node:test';
import assert from 'node:assert/strict';
import {createNarrator, speechRate} from '../js/speech.js';
import {PROBLEMS} from '../js/problems.js';

test('uses stored readings for all 180 prompts and keeps only the latest utterance', () => {
  const calls = [];
  const local = {lang: 'ja-JP', localService: true};
  const synth = {
    getVoices: () => [{lang: 'ja-JP', localService: false}, local],
    speak: utterance => calls.push(utterance),
    cancel: () => calls.push('cancel'),
  };
  const narrator = createNarrator(synth, class {constructor(text) {this.text = text;}});
  for (const problem of PROBLEMS) assert.equal(narrator.read(problem.reading, 1.4), true, problem.id);
  const spoken = calls.filter(call => call !== 'cancel');
  assert.equal(spoken.length, 180);
  assert.deepEqual(spoken.map(call => call.text), PROBLEMS.map(problem => problem.reading));
  assert.ok(spoken.some(call => call.text.includes('みなも')));
  assert.ok(spoken.every(call => call.voice === local && call.rate === 1.4));
  assert.equal(calls.filter(call => call === 'cancel').length, 179);
  narrator.stop();
  assert.equal(calls.at(-1), 'cancel');
  assert.equal(narrator.read('水面', 1), false);
});

test('skips network voices and missing APIs, and normalizes rate', () => {
  const synth = {getVoices: () => [{lang: 'ja-JP', localService: false}], speak: () => assert.fail()};
  assert.equal(createNarrator(synth, class {}).read('みなも', 1), false);
  assert.equal(createNarrator(null, null).read('みなも', 1), false);
  assert.deepEqual([speechRate(0), speechRate(9), speechRate(1.36), speechRate(null)], [.5, 2, 1.4, 1]);
});
