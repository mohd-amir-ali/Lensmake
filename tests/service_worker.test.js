const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={},matched=[];
const context={URL,Set,Promise,Response,self:{registration:{scope:'https://example.test/Lensmake/'},location:{origin:'https://example.test'},addEventListener:(k,v)=>events[k]=v},caches:{open:async()=>({match:async key=>{matched.push(key);return {ok:true};}})},fetch:async()=>{throw new Error('Offline');}};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),context);
async function request(path,method='GET',mode='navigate'){
 let response;events.fetch({request:{url:'https://example.test/Lensmake/'+path,method,mode},respondWith(value){response=value;}});if(response)await response;return !!response;
}
(async()=>{
 assert.equal(await request(''),true);assert.equal(matched.pop(),'./index.html');
 assert.equal(await request('index.html?view=phone'),true);assert.equal(matched.pop(),'./index.html');
 assert.equal(await request('app.html?build=70200'),true);assert.equal(matched.pop(),'./app.html');
 assert.equal(await request('unknown.html'),false);assert.equal(await request('api/orders','POST'),false);assert.equal(await request('private.json','GET','cors'),false);
 process.stdout.write('PASS: offline web/native navigation and public request boundaries.\n');
})().catch(error=>{process.stderr.write(error.stack+'\n');process.exitCode=1;});
