const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('scripts/web_platform.js','utf8');
function create(search=''){
 const callbacks={},buttons=['tablet','phone','native'].map(view=>({tagName:'BUTTON',dataset:{view},attrs:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this[k]=v;}}));
 const stage={dataset:{},clientWidth:1200,clientHeight:900},frame={style:{}},application={style:{},src:'app.html'},rotate={addEventListener(k,v){this[k]=v;}};
 const nodes={'platform-stage':stage,'device-frame':frame,application,'rotate-view':rotate};
 const scope={document:{getElementById:id=>nodes[id],querySelectorAll:()=>buttons},location:{search,hash:''},sessionStorage:{getItem(){return null;},setItem(){}},URLSearchParams,getComputedStyle:()=>({paddingLeft:'20',paddingRight:'20',paddingTop:'20',paddingBottom:'20'}),ResizeObserver:class{observe(){}},window:{matchMedia:()=>({matches:false}),addEventListener:(k,v)=>callbacks[k]=v,ResizeObserver:true}};
 vm.runInNewContext(source,scope);return {stage,frame,application,rotate,buttons,callbacks};
}
const app=create();assert.equal(app.application.style.width,'100%');
app.buttons[0].click();assert.equal(app.application.style.width,'820px');assert.equal(app.application.style.height,'1180px');
assert.ok(parseFloat(app.frame.style.height)<=860);assert.equal(app.application.src,'app.html');
app.rotate.click();assert.equal(app.application.style.width,'1180px');assert.equal(app.application.style.height,'820px');
app.buttons[1].click();assert.equal(app.application.style.width,'390px');assert.equal(app.application.style.height,'844px');
app.stage.clientWidth=320;app.stage.clientHeight=500;app.callbacks.resize();assert.ok(parseFloat(app.frame.style.width)<=280);assert.ok(parseFloat(app.frame.style.height)<=460);
app.buttons[2].click();assert.equal(app.application.style.transform,'none');assert.equal(app.rotate.hidden,true);
assert.equal(create('?view=invalid').stage.dataset.view,'native');assert.equal(create('?view=tablet').stage.dataset.view,'tablet');
process.stdout.write('PASS: website view sizing, rotation, invalid input and retained iframe.\n');
