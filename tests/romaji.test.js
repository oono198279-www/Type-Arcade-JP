import test from 'node:test';import assert from 'node:assert/strict';
import {RomajiInput,representativeRomaji,tokenize,toHiragana} from '../js/romaji.js';
function type(reading,input){const e=new RomajiInput(reading);for(const k of input){const r=e.input(k);assert.equal(r.accepted,true,`${reading}: ${input} failed at ${k}`);}return e.complete;}
test('common alternate romanizations',()=>{for(const [k,v] of [['し','shi'],['し','si'],['ち','chi'],['ち','ti'],['つ','tsu'],['つ','tu'],['ふ','fu'],['ふ','hu'],['しゃ','sya'],['じゃ','zya']])assert.ok(type(k,v));});
test('contracted, foreign and katakana input',()=>{assert.ok(type('きょう','kyou'));assert.ok(type('シェア','shea'));assert.ok(type('ファイル','fairu'));assert.equal(toHiragana('ゲーム'),'げーむ');});
test('sokuon accepts doubled consonant and explicit small tsu',()=>{assert.ok(type('きって','kitte'));assert.ok(type('きって','kixtute'));assert.ok(type('ざっし','zasshi'));});
test('n before consonant, vowel and n-row',()=>{assert.ok(type('しんぶん','shinbun'));assert.ok(type('かんい',"kan'i"));assert.ok(type('かんい','kanni'));assert.ok(type('こんにちは','konnichiha'));});
test('candidate display shows only the keys still needed',()=>{
  const hello=new RomajiInput('こんにちは');
  for(const key of 'konn')assert.equal(hello.input(key).accepted,true);
  assert.deepEqual(hello.candidates,['i']);
  assert.equal(hello.remainingRepresentative,'ichiha');
  for(const key of 'ichiha')assert.equal(hello.input(key).accepted,true);
  assert.equal(hello.complete,true);

  const nasal=new RomajiInput('かんい');
  for(const key of 'kax')assert.equal(nasal.input(key).accepted,true);
  assert.deepEqual(nasal.candidates,['n']);
  assert.equal(nasal.remainingRepresentative,'ni');
  assert.equal(nasal.input('n').accepted,true);
  assert.equal(nasal.input('i').complete,true);
});
test('wrong key does not advance',()=>{const e=new RomajiInput('し');assert.equal(e.input('x').accepted,false);assert.equal(e.index,0);assert.equal(e.input('s').accepted,true);assert.equal(e.input('i').complete,true);});
test('punctuation and long mark',()=>{assert.ok(type('けーき。','ke-ki.'));assert.equal(representativeRomaji('「はい！」'),'[hai!]');assert.doesNotThrow(()=>tokenize('つづく'));});
