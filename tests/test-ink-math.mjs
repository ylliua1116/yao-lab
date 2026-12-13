import assert from 'node:assert/strict';
import '../atelier-geometry.js';
const G=globalThis.YaoGeometry;
for(const a of G.states){
 const shells=G.shells(a);
 assert.deepEqual(shells.map(s=>s.length),[1,6,15,20,15,6,1]);
 for(const [k,group] of shells.entries()) for(const b of group)for(const reverse of [false,true]){
  const r=G.orderedRoute(a,b,reverse);assert.equal(r.length,k+1);assert.equal(r[0],a);assert.equal(r.at(-1),b);
  for(let i=1;i<r.length;i++)assert.equal(G.xor(r[i-1],r[i]).replaceAll('0','').length,1);
 }
}
assert.equal(G.factorial(6),720);assert.equal(G.factorial(0),1);
assert.equal((G.graph(.4,.38,'111000','110100',{mode:'all',shell:2,markedRoute:['111000','110000','110100']}).match(/data-shell-point/g)||[]).length,15);
console.log('PASS all 4096 pairs, two flip orders, seven Hamming shells, and rendered shell counts.');
