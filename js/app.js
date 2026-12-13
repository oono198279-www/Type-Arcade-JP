import {COURSES,problemsFor} from './problems.js';
import {RomajiInput} from './romaji.js';
import {ProblemQueue} from './queue.js';
import {loadState,saveState,addRecord,bestFor} from './storage.js';

import {createNarrator, speechRate} from './speech.js';

const $=id=>document.getElementById(id); const screens=['home','play','result','records'];
let saved=loadState();
const narrator=createNarrator();
let config={mode:'practice',course:'basic'};
let game=null; let audio=null;

function show(name){if(name!=='play')narrator.stop();screens.forEach(s=>$(s+'-screen').hidden=s!==name);if(name==='home')$('start-button').focus();}
function renderCourses(){
  $('course-list').replaceChildren(...COURSES.map(c=>{const b=document.createElement('button');b.className='course'+(c.id===config.course?' selected':'');b.dataset.course=c.id;const name=document.createElement('span');name.textContent=c.label;const note=document.createElement('small');note.textContent=c.description;b.append(name,note);return b;}));
}
function setMode(mode){config.mode=mode;document.querySelectorAll('.mode').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));$('mode-note').textContent=mode==='game'?'60秒スコアアタック':'時間制限なし';$('course-heading').textContent=mode==='game'?'難易度を選択':'コースを選択';}
function setSetting(name,value){saved.settings[name]=value;saveState(saved);const el=$(name==='sound'?'sound-toggle':'motion-toggle');el.setAttribute('aria-pressed',String(value));if(name==='motion')document.body.classList.toggle('no-motion',!value);}
function beep(ok=true){if(!saved.settings.sound)return;try{audio??=new AudioContext();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=ok?660:150;g.gain.value=.035;o.connect(g).connect(audio.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.09);o.stop(audio.currentTime+.1);}catch{}}
function start(){
  const list=problemsFor(config.course); game={queue:new ProblemQueue(list,{repeat:config.course==='basic'}),engine:null,problem:null,started:performance.now(),pausedAt:0,pauseTotal:0,paused:false,correctKeys:0,misses:0,score:0,combo:0,maxCombo:0,completed:0,target:config.mode==='practice'?Math.min(10,list.length):Infinity,timeLeft:60,lastTick:performance.now()};
  show('play');nextProblem();updateHud();if(config.mode==='game')game.timer=setInterval(tick,100);$('play-screen').focus();
}
function nextProblem(){game.problem=game.queue.next();game.engine=new RomajiInput(game.problem.reading);$('prompt-text').textContent=game.problem.text;$('reading').textContent=game.problem.reading;$('typed-romaji').textContent='';$('remaining-romaji').textContent=game.engine.representative;$('candidate-note').textContent='入力候補: '+game.engine.current.options.join(' / ');readCurrentProblem();}
function elapsed(){return Math.max(.001,(performance.now()-game.started-game.pauseTotal)/60000);}
function accuracy(){const total=game.correctKeys+game.misses;return total?game.correctKeys/total*100:100;}
function updateHud(){
  $('kpm').textContent=Math.round(game.correctKeys/elapsed());$('accuracy').textContent=Math.round(accuracy())+'%';$('misses').textContent=game.misses;$('score').textContent=game.score.toLocaleString();$('combo').textContent='×'+game.combo;
  const pct=config.mode==='practice'?Math.min(100,game.completed/game.target*100):Math.min(100,(60-game.timeLeft)/60*100);$('progress-bar').style.width=pct+'%';$('progress-text').textContent=Math.round(pct)+'%';$('timer-wrap').hidden=config.mode!=='game';$('timer').textContent=config.mode==='game'?`00:${String(Math.max(0,Math.ceil(game.timeLeft))).padStart(2,'0')}`:'--:--';
}
function tick(){if(!game||game.paused)return;game.timeLeft=60-(performance.now()-game.started-game.pauseTotal)/1000;if(game.timeLeft<=0)finish();else updateHud();}
function handleType(key){
  const result=game.engine.input(key); const card=$('typing-card');card.classList.remove('miss','correct');void card.offsetWidth;
  if(!result.accepted){game.misses++;game.combo=0;card.classList.add('miss');beep(false);updateHud();return;}
  game.correctKeys++;$('typed-romaji').textContent=game.engine.typed;$('remaining-romaji').textContent=game.engine.remainingRepresentative;$('candidate-note').textContent=game.engine.complete?'正解！':'入力候補: '+game.engine.candidates.join(' / ');beep(true);
  if(result.complete){game.completed++;game.combo++;game.maxCombo=Math.max(game.maxCombo,game.combo);const base=100+game.problem.difficulty*30;game.score+=Math.round(base*(1+Math.min(game.combo,20)*.05));card.classList.add('correct');updateHud();if(config.mode==='practice'&&game.completed>=game.target)setTimeout(finish,180);else setTimeout(()=>{if(game)nextProblem();},160);}else updateHud();
}
function pause(){if(!game)return;game.paused=!game.paused;if(game.paused){narrator.stop();game.pausedAt=performance.now();$('pause-overlay').hidden=false;}else{game.pauseTotal+=performance.now()-game.pausedAt;$('pause-overlay').hidden=true;}$('live-region').textContent=game.paused?'一時停止しました':'再開しました';}
function finish(){if(!game)return;clearInterval(game.timer);const kpm=Math.round(game.correctKeys/elapsed()),acc=Math.round(accuracy()),rank=acc>=98&&kpm>=300?'S':acc>=95&&kpm>=220?'A':acc>=90&&kpm>=140?'B':acc>=80?'C':'D';const record={mode:config.mode,course:config.course,score:game.score,kpm,accuracy:acc,misses:game.misses,maxCombo:game.maxCombo,rank};const before=bestFor(saved,config.mode,config.course);addRecord(saved,record);saveState(saved);$('rank').textContent=rank;$('result-score').textContent=game.score.toLocaleString();$('result-kpm').textContent=kpm;$('result-accuracy').textContent=acc+'%';$('result-combo').textContent=game.maxCombo;$('best-message').textContent=(!before||(config.mode==='game'?game.score>before.score:kpm>before.kpm))?'NEW BEST! 自己ベスト更新！':'また挑戦して記録を伸ばそう。';game=null;show('result');}
function renderRecords(){const host=$('records-content');host.replaceChildren();if(!saved.records.length){const p=document.createElement('p');p.textContent='まだ記録がありません。最初のプレイを始めましょう！';host.append(p);}else saved.records.forEach(r=>{const row=document.createElement('div');row.className='record-row';const course=COURSES.find(c=>c.id===r.course)?.label||r.course;[`${r.mode==='game'?'ゲーム':'練習'} / ${course}`,`スコア ${Number(r.score||0).toLocaleString()}`,`KPM ${r.kpm}`,`正確率 ${r.accuracy}%`,new Date(r.date).toLocaleString('ja-JP')].forEach(v=>{const s=document.createElement('span');s.textContent=v;row.append(s);});host.append(row);});show('records');}
function home(){if(game){clearInterval(game.timer);game=null;}$('pause-overlay').hidden=true;show('home');}

document.addEventListener('click',e=>{const mode=e.target.closest('[data-mode]')?.dataset.mode;if(mode)setMode(mode);const course=e.target.closest('[data-course]')?.dataset.course;if(course){config.course=course;renderCourses();}const action=e.target.closest('[data-action]')?.dataset.action;if(action==='start'||action==='replay')start();if(action==='home')home();if(action==='pause')pause();if(action==='records')renderRecords();if(action==='clear-records'&&confirm('すべてのプレイ記録を削除しますか？')){saved.records=[];saveState(saved);renderRecords();}});
$('sound-toggle').addEventListener('click',()=>setSetting('sound',!saved.settings.sound));$('motion-toggle').addEventListener('click',()=>setSetting('motion',!saved.settings.motion));
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.keyCode===229||$('speech-dialog').open)return;
  const active=screens.find(s=>!$(s+'-screen').hidden);
  if(e.key==='Escape'&&active==='play'){e.preventDefault();pause();return;}
  if(e.key==='Enter'&&(active==='home'||active==='result')){e.preventDefault();start();return;}
  if(active==='home'&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();const i=COURSES.findIndex(c=>c.id===config.course),d=e.key==='ArrowDown'?1:-1;config.course=COURSES[(i+d+COURSES.length)%COURSES.length].id;renderCourses();return;}
  if(active==='play'&&game&&!game.paused&&e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();if(/^[\x20-\x7e]$/.test(e.key))handleType(e.key);}
  if(active==='play'&&e.key==='Backspace')e.preventDefault();
});
setSetting('sound',saved.settings.sound);setSetting('motion',saved.settings.motion);renderCourses();setMode('practice');

function readCurrentProblem() {
  if (saved.settings.speech === true && game && !game.paused && !game.engine.complete && !$('play-screen').hidden) {
    narrator.read(game.problem.reading, saved.settings.speechRate);
  }
}

function syncSpeechSettings() {
  const enabled = saved.settings.speech === true;
  const rate = speechRate(saved.settings.speechRate);
  $('speech-play').textContent = enabled ? '🔊' : '🔇';
  $('speech-play').setAttribute('aria-pressed', String(enabled));
  $('speech-enabled').checked = enabled;
  $('speech-rate').disabled = !enabled;
  $('speech-rate').value = rate;
  $('speech-rate-value').textContent = rate.toFixed(1) + '倍';
  $('speech-status').textContent = narrator.available()
    ? '端末内の日本語音声を使用します。'
    : '端末内の日本語音声が見つからないため、読み上げをスキップします。';
}

function setSpeechEnabled(enabled) {
  saved.settings.speech = enabled;
  saveState(saved);
  syncSpeechSettings();
  if (enabled) readCurrentProblem();
  else narrator.stop();
}

$('speech-settings').addEventListener('click', () => {
  syncSpeechSettings();
  $('speech-dialog').showModal();
});
$('speech-enabled').addEventListener('change', event => setSpeechEnabled(event.target.checked));
$('speech-rate').addEventListener('input', event => {
  saved.settings.speechRate = speechRate(event.target.valueAsNumber);
  saveState(saved);
  syncSpeechSettings();
});
$('speech-play').addEventListener('mousedown', event => event.preventDefault());
$('speech-play').addEventListener('click', () => setSpeechEnabled(saved.settings.speech !== true));
window.speechSynthesis?.addEventListener?.('voiceschanged', syncSpeechSettings);
window.addEventListener('pagehide', narrator.stop);
syncSpeechSettings();

const touchKeyboard = $('touch-keyboard');
const keyboardToggle = $('keyboard-toggle');
for (const keys of ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', "-'[],./!?", ' ']) {
  const row = document.createElement('div');
  row.className = 'touch-key-row';
  for (const key of keys) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.key = key;
    button.textContent = key === ' ' ? 'Space' : key;
    row.append(button);
  }
  touchKeyboard.append(row);
}
keyboardToggle.addEventListener('click', () => {
  touchKeyboard.hidden = !touchKeyboard.hidden;
  keyboardToggle.setAttribute('aria-expanded', String(!touchKeyboard.hidden));
});
touchKeyboard.addEventListener('click', event => {
  const button = event.target.closest('button[data-key]');
  if (button && game && !game.paused && !game.engine.complete) handleType(button.dataset.key);
});
