import test from 'node:test';import assert from 'node:assert/strict';
import {PROBLEMS,COURSES,problemsFor} from '../js/problems.js';import {tokenize} from '../js/romaji.js';
test('problem library has exactly 180 unique valid entries',()=>{assert.equal(PROBLEMS.length,180);assert.equal(new Set(PROBLEMS.map(p=>p.id)).size,180);for(const p of PROBLEMS){assert.ok(p.text&&p.reading&&p.category&&p.difficulty);assert.doesNotThrow(()=>tokenize(p.reading),`${p.id}: ${p.reading}`);assert.equal(/[ァ-ヶ]/.test(p.reading),false);}});
test('course counts match specification',()=>{for(const c of COURSES)assert.equal(problemsFor(c.id).length,c.count,c.id);});
