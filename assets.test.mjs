import test from 'node:test';import assert from 'node:assert/strict';import {readFile,stat} from 'node:fs/promises';import{createHash}from'node:crypto';
test('Bundled Kenney sedan is the licensed, complete self-contained GLB',async()=>{
 const b=await readFile(new URL('../dist/assets/sedan.glb',import.meta.url));
 assert.equal(b.length,190000);assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(8),b.length);
 assert.equal(createHash('sha256').update(b).digest('hex'),'d800b250529d6a32ac766e19ca584ffe9100dfdc9c12f0214ee76c8d276ffd8b');
 const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));assert.ok(j.buffers.every(a=>!a.uri));assert.ok(j.images.every(a=>a.bufferView!==undefined));assert.ok(!j.extensionsRequired?.length);
 assert.match(await readFile(new URL('../dist/assets/SEDAN-CREDITS.txt',import.meta.url),'utf8'),/CC0/);
});
test('Runtime paths exist locally and all visible static instructions have both languages',async()=>{
 const s=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
 for(const m of s.matchAll(/(?:src|href)="([^"#?]+)(?:\?[^"#]+)?"/g)){
  if(/^https?:/.test(m[1])||m[1]==='./')continue;await stat(new URL('../dist/'+m[1],import.meta.url));
 }
 assert.doesNotMatch(s,/<script[^>]+src="https:/);
 const count=l=>[...s.matchAll(new RegExp('data-'+l+'=','g'))].length;
 assert.equal(count('bn'),count('en'));
});
