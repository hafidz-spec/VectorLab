const memory=new Map();
export const storage={
 get(k){try{return localStorage.getItem('veclab.'+k)}catch{return memory.get(k)??null}},
 set(k,v){try{localStorage.setItem('veclab.'+k,v)}catch{memory.set(k,v)}},
 remove(k){try{localStorage.removeItem('veclab.'+k)}catch{}memory.delete(k)},
 history(){try{const h=JSON.parse(this.get('recent')||'[]');return Array.isArray(h)?h:[]}catch{return[]}},
 visit(id){this.set('recent',JSON.stringify([{id,time:Date.now()},...this.history().filter(x=>x.id!==id)].slice(0,20)))}
};
