/* Minimal DOM contract for controller regression tests. Not a layout/browser test. */
var window=globalThis;
var elements=[],byId={},documentListeners={};
var localStorage={getItem:function(k){return this[k]==null?null:String(this[k]);},setItem:function(k,v){this[k]=String(v);},removeItem:function(k){delete this[k];}};
var navigator={onLine:true};
var history={pushState:function(){},replaceState:function(){}};
var location={hash:'',protocol:'file:',reload:function(){}};
var printCalls=0;
window.print=function(){printCalls++;};
window.addEventListener=function(){};
var testClock=0,testTimerId=0,testTimers={};
window.performance={now:function(){return testClock;}};
var setTimeout=function(fn,delay){var id=++testTimerId;testTimers[id]={fn:fn,at:testClock+(delay||0)};return id;};
var clearTimeout=function(id){delete testTimers[id];},setInterval=function(){return 1;},clearInterval=function(){};
function advanceTimers(ms){var end=testClock+ms,guard=0;while(true){var ids=Object.keys(testTimers).filter(function(id){return testTimers[id].at<=end;}).sort(function(a,b){return testTimers[a].at-testTimers[b].at;});if(!ids.length)break;if(++guard>1000)throw new Error('Timer loop');var id=ids[0],t=testTimers[id];testClock=t.at;delete testTimers[id];t.fn();}testClock=end;}
function Node(tag,attrs){
 this.tagName=tag.toUpperCase();this.attrs=attrs||{};this.id=this.attrs.id||'';this.value=this.attrs.value||'';this.checked='checked' in this.attrs;this.style={};this.textContent='';this.disabled=false;this.offsetParent={};this.dataset={};this.listeners={};this._html='';
 var self=this;Object.keys(this.attrs).filter(function(k){return k.indexOf('data-')===0;}).forEach(function(k){self.dataset[k.slice(5).replace(/-([a-z])/g,function(_,c){return c.toUpperCase();})]=self.attrs[k];});
 var classes=(this.attrs.class||'').split(' ');this.classList={add:function(x){if(classes.indexOf(x)<0)classes.push(x);},remove:function(x){classes=classes.filter(function(c){return c!==x;});},contains:function(x){return classes.indexOf(x)>=0;},toggle:function(x,force){var set=force==null?!this.contains(x):force;if(set)this.add(x);else this.remove(x);return set;}};
 Object.defineProperty(this,'innerHTML',{get:function(){return this._html;},set:function(html){var old=this._childIds||[];old.forEach(function(id){var n=byId[id];elements=elements.filter(function(x){return x!==n;});delete byId[id];});this._html=String(html);var before=Object.keys(byId);parseDOM(this._html);this._childIds=Object.keys(byId).filter(function(id){return before.indexOf(id)<0;});}});
}
Node.prototype.getAttribute=function(k){return this.attrs[k]||null;};
Node.prototype.setAttribute=function(k,v){this.attrs[k]=String(v);};
Node.prototype.hasAttribute=function(k){return k in this.attrs;};
Node.prototype.addEventListener=function(k,f){(this.listeners[k]||(this.listeners[k]=[])).push(f);};
Node.prototype.focus=function(){document.activeElement=this;};
Node.prototype.closest=function(selector){if(selector==='button')return this.tagName==='BUTTON'?this:null;return this;};
Node.prototype.querySelectorAll=function(s){return document.querySelectorAll(s);};
Node.prototype.click=function(){var e={target:this,preventDefault:function(){},stopPropagation:function(){}};(this.listeners.click||[]).forEach(function(f){f(e);});(documentListeners.click||[]).forEach(function(f){f(e);});};
function parseDOM(html){var re=/<([a-z][a-z0-9]*)\b([^>]*)>/gi,m;while((m=re.exec(html))){var attrs={},ar=/([\w-]+)(?:="([^"]*)"|='([^']*)')?/g,a;while((a=ar.exec(m[2])))attrs[a[1]]=a[2]==null?(a[3]||''):a[2];var n=new Node(m[1],attrs);elements.push(n);if(n.id)byId[n.id]=n;}}
var document={documentElement:new Node('html'),activeElement:null,getElementById:function(id){return byId[id]||null;},contains:function(n){return elements.indexOf(n)>=0;},addEventListener:function(k,f){(documentListeners[k]||(documentListeners[k]=[])).push(f);},querySelectorAll:function(s){if(s[0]==='.')return elements.filter(function(n){return n.classList.contains(s.slice(1));});if(s[0]==='#')return byId[s.slice(1)]?[byId[s.slice(1)]]:[];return [];},querySelector:function(s){return this.querySelectorAll(s)[0]||null;},createElement:function(t){return new Node(t);}};

Node.prototype.animate=function(frames,options){
 return {frames:frames,options:options,currentTime:0,playState:'running',play:function(){this.playState='running';},pause:function(){this.playState='paused';},cancel:function(){this.playState='idle';}};
};
