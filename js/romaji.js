const BASE = {
  'あ':['a'],'い':['i'],'う':['u'],'え':['e'],'お':['o'],
  'か':['ka'],'き':['ki'],'く':['ku'],'け':['ke'],'こ':['ko'],
  'さ':['sa'],'し':['shi','si'],'す':['su'],'せ':['se'],'そ':['so'],
  'た':['ta'],'ち':['chi','ti'],'つ':['tsu','tu'],'て':['te'],'と':['to'],
  'な':['na'],'に':['ni'],'ぬ':['nu'],'ね':['ne'],'の':['no'],
  'は':['ha'],'ひ':['hi'],'ふ':['fu','hu'],'へ':['he'],'ほ':['ho'],
  'ま':['ma'],'み':['mi'],'む':['mu'],'め':['me'],'も':['mo'],
  'や':['ya'],'ゆ':['yu'],'よ':['yo'],
  'ら':['ra'],'り':['ri'],'る':['ru'],'れ':['re'],'ろ':['ro'],
  'わ':['wa'],'を':['wo'],'ん':['n','nn','xn'],
  'が':['ga'],'ぎ':['gi'],'ぐ':['gu'],'げ':['ge'],'ご':['go'],
  'ざ':['za'],'じ':['ji','zi'],'ず':['zu'],'ぜ':['ze'],'ぞ':['zo'],
  'だ':['da'],'ぢ':['di','ji'],'づ':['du','zu'],'で':['de'],'ど':['do'],
  'ば':['ba'],'び':['bi'],'ぶ':['bu'],'べ':['be'],'ぼ':['bo'],
  'ぱ':['pa'],'ぴ':['pi'],'ぷ':['pu'],'ぺ':['pe'],'ぽ':['po'],
  'ぁ':['xa','la'],'ぃ':['xi','li'],'ぅ':['xu','lu'],'ぇ':['xe','le'],'ぉ':['xo','lo'],
  'ゃ':['xya','lya'],'ゅ':['xyu','lyu'],'ょ':['xyo','lyo'],'ゎ':['xwa','lwa'],
  'ー':['-'],'、':[','],'。':['.'],'・':['/'],'！':['!'],'？':['?'],'「':['['],'」':[']'],'　':[' '],' ':[' ']
};

const COMBO = {
  'きゃ':['kya'],'きゅ':['kyu'],'きょ':['kyo'],'ぎゃ':['gya'],'ぎゅ':['gyu'],'ぎょ':['gyo'],
  'しゃ':['sha','sya'],'しゅ':['shu','syu'],'しょ':['sho','syo'],
  'じゃ':['ja','jya','zya'],'じゅ':['ju','jyu','zyu'],'じょ':['jo','jyo','zyo'],
  'ちゃ':['cha','tya','cya'],'ちゅ':['chu','tyu','cyu'],'ちょ':['cho','tyo','cyo'],
  'にゃ':['nya'],'にゅ':['nyu'],'にょ':['nyo'],'ひゃ':['hya'],'ひゅ':['hyu'],'ひょ':['hyo'],
  'びゃ':['bya'],'びゅ':['byu'],'びょ':['byo'],'ぴゃ':['pya'],'ぴゅ':['pyu'],'ぴょ':['pyo'],
  'みゃ':['mya'],'みゅ':['myu'],'みょ':['myo'],'りゃ':['rya'],'りゅ':['ryu'],'りょ':['ryo'],
  'いぇ':['ye'],'うぁ':['wha','ula'],'うぃ':['wi','whi'],'うぇ':['we','whe'],'うぉ':['who'],
  'ゔぁ':['va'],'ゔぃ':['vi'],'ゔ':['vu'],'ゔぇ':['ve'],'ゔぉ':['vo'],
  'ふぁ':['fa'],'ふぃ':['fi'],'ふぇ':['fe'],'ふぉ':['fo'],'ふゅ':['fyu'],
  'てぃ':['thi','ti'],'でぃ':['dhi','di'],'てゅ':['thu'],'でゅ':['dhu'],
  'とぅ':['twu'],'どぅ':['dwu'],'つぁ':['tsa'],'つぃ':['tsi'],'つぇ':['tse'],'つぉ':['tso'],
  'くぁ':['kwa'],'くぃ':['kwi'],'くぇ':['kwe'],'くぉ':['kwo'],'ぐぁ':['gwa'],'しぇ':['she','sye'],'じぇ':['je','jye','zye'],
  'ちぇ':['che','tye'],'すぃ':['swi'],'ずぃ':['zwi']
};

export function toHiragana(value){return value.replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));}

export function tokenize(reading){
  const text=toHiragana(reading); const tokens=[];
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(ch==='っ'){
      const pair=text.slice(i+1,i+3); const single=text[i+1]; const next=(COMBO[pair]||BASE[single]||[]);
      const consonants=[...new Set(next.map(x=>x[0]).filter(x=>x&&!/[aeioun]/.test(x)))];
      tokens.push({kana:ch,options:[...consonants,'xtu','ltu']}); continue;
    }
    const pair=text.slice(i,i+2);
    if(COMBO[pair]){tokens.push({kana:pair,options:COMBO[pair]});i++;continue;}
    if(!BASE[ch]) throw new Error(`入力未対応文字: ${ch}`);
    let options=BASE[ch];
    if(ch==='ん'){
      const next=text[i+1];
      const following=COMBO[text.slice(i+1,i+3)] || BASE[next] || [];
      // A following consonant can confirm a lone n, except n and y.
      // Keep ん explicit at the end, before punctuation and before っ.
      const canOmitSecondN=following.length>0 &&
        following.every(option=>/^[bcdfghjklmpqrstvwxz]/.test(option));
      options=canOmitSecondN?['n','nn',"n'",'xn']:['nn',"n'",'xn'];
    }
    tokens.push({kana:ch,options});
  }
  return tokens;
}

export function representativeRomaji(reading){return tokenize(reading).map(t=>t.options[0]).join('');}

export class RomajiInput {
  constructor(reading){this.tokens=tokenize(reading);this.reset();}
  reset(){this.index=0;this.buffer='';this.typed='';this.accepted=[];this.optionalNasalEnd=false;}
  get current(){return this.tokens[this.index];}
  get complete(){return this.index>=this.tokens.length;}
  get representative(){return this.tokens.map(t=>t.options[0]).join('');}
  get remainingRepresentative(){
    if(this.complete)return '';
    return this.candidates[0]+this.tokens.slice(this.index+1).map(t=>t.options[0]).join('');
  }
  get candidates(){return this.complete?[]:this.current.options.filter(x=>x.startsWith(this.buffer)).map(x=>x.slice(this.buffer.length));}
  input(key){
    if(this.complete||!key||key.length!==1)return {accepted:false,complete:this.complete};
    const trial=(this.buffer+key.toLowerCase()); const matches=this.current.options.filter(x=>x.startsWith(trial));
    const lower=key.toLowerCase();
    if(this.optionalNasalEnd&&(lower==='n'||lower==="'")){
      this.optionalNasalEnd=false;
      this.typed+=lower;
      this.accepted[this.accepted.length-1]+=lower;
      return {accepted:true,tokenComplete:false,complete:false,candidates:this.candidates};
    }
    if(!matches.length)return {accepted:false,complete:false};
    this.buffer=trial;this.typed+=key.toLowerCase();
    this.optionalNasalEnd=false;
    if(matches.includes(trial)){
      this.optionalNasalEnd=this.current.kana==='ん'&&trial==='n';
      this.accepted.push(trial);this.index++;this.buffer='';
    }
    return {accepted:true,tokenComplete:this.buffer==='',complete:this.complete,candidates:this.candidates};
  }
}
