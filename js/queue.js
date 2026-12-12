export function shuffle(items, random=Math.random){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
export class ProblemQueue{
  constructor(items,{random=Math.random,repeat=false}={}){if(!items.length)throw new Error('問題がありません');this.source=[...items];this.random=random;this.repeat=repeat;this.previous=null;this.refill();}
  refill(){this.items=shuffle(this.source,this.random);if(this.previous&&this.items.length>1&&this.items[0].id===this.previous.id){[this.items[0],this.items[1]]=[this.items[1],this.items[0]];}}
  next(){if(!this.items.length)this.refill();const value=this.items.shift();this.previous=value;if(this.repeat&&Math.random()<.12)this.items.splice(Math.min(2,this.items.length),0,value);return value;}
}
