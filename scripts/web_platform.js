(function(){
  'use strict';
  var stage=document.getElementById('platform-stage');
  var frame=document.getElementById('device-frame');
  var application=document.getElementById('application');
  var rotate=document.getElementById('rotate-view');
  var sizes={tablet:[820,1180],phone:[390,844]};
  var mode='native',landscape=false;
  function readPreference(){try{return sessionStorage.getItem('lensmake_web_view');}catch(e){return null;}}
  function writePreference(){try{sessionStorage.setItem('lensmake_web_view',mode);}catch(e){}}
  function resize(){
    if(mode==='native'){
      frame.style.width='100%';frame.style.height='100%';
      application.style.width='100%';application.style.height='100%';application.style.transform='none';return;
    }
    var size=sizes[mode],width=size[landscape?1:0],height=size[landscape?0:1];
    var styles=getComputedStyle(stage);
    var availableWidth=stage.clientWidth-parseFloat(styles.paddingLeft)-parseFloat(styles.paddingRight);
    var availableHeight=stage.clientHeight-parseFloat(styles.paddingTop)-parseFloat(styles.paddingBottom);
    var scale=Math.min(1,Math.max(0,availableWidth)/width,Math.max(0,availableHeight)/height);
    frame.style.width=(width*scale)+'px';frame.style.height=(height*scale)+'px';
    application.style.width=width+'px';application.style.height=height+'px';application.style.transform='scale('+scale+')';
  }
  function select(value){
    mode=value==='tablet'||value==='phone'?value:'native';landscape=false;
    stage.dataset.view=mode;rotate.hidden=mode==='native';
    document.querySelectorAll('[data-view]').forEach(function(button){if(button.tagName==='BUTTON')button.setAttribute('aria-pressed',String(button.dataset.view===mode));});
    writePreference();resize();
  }
  if(window.matchMedia('(display-mode: standalone)').matches){location.replace('app.html'+location.hash);return;}
  document.querySelectorAll('button[data-view]').forEach(function(button){button.addEventListener('click',function(){select(button.dataset.view);});});
  rotate.addEventListener('click',function(){landscape=!landscape;resize();});
  window.addEventListener('resize',resize);
  if(window.ResizeObserver)new ResizeObserver(resize).observe(stage);
  var requested=new URLSearchParams(location.search).get('view');
  select(requested||readPreference()||'native');
})();
