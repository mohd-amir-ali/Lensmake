/* Regression coverage for V4 order, prescription and cancellation defects. */
(function(){
  var C=LensmakeCommerce;
  function assert(ok,label){if(!ok)throw new Error(label);}
  var rx={odSph:'-2.25',odCyl:'-0.50',odAxis:'90',osSph:'-2',osCyl:'0',osAxis:'',pd:'63'};
  assert(!C.validateRx(rx,false).length,'Valid prescription rejected');
  ['','abc','-22','1.13'].forEach(function(v){assert(C.validateRx(Object.assign({},rx,{odSph:v}),false).length,'Invalid sphere accepted: '+v);});
  assert(C.validateRx(Object.assign({},rx,{odAxis:'181'}),false).length,'Invalid axis accepted');
  assert(C.validateRx(Object.assign({},rx,{pd:'0'}),false).length,'Invalid PD accepted');
  assert(!C.validateRx({odSph:'-1'},true,['od']).length,'Single-eye contacts require other eye');
  var items=[{name:'Frame',qty:2,unitUsd:100.05,rx:rx,rxSummary:'OD -2.25',colorName:'Black'}];
  var tier={discountPct:10,pointsMultiplier:2};
  var totals=C.totals(items,tier,true);
  assert(totals.subtotal===200.10&&totals.memberSavings===20.01&&totals.promoSavings===27.01&&totals.total===153.08,'Currency rounding or discount stacking failed');
  var now=Date.parse('2026-11-21T10:00:00Z');
  var address={name:'Demo Buyer',email:'demo@example.com',phone:'+1 555 555 0100',address:'Example Street',city:'Example',region:'IL',postal:'60000',country:'United States',payment:'Card preview'};
  assert(!C.validateAddress(address).length,'Valid address rejected');
  assert(C.validateAddress(Object.assign({},address,{email:'bad'})).length,'Invalid email accepted');
  var order=C.createOrder(items,tier,true,address,{code:'USD',rate:1},now,'LM-TEST');
  items[0].rx.odSph='-7';address.name='Changed';
  assert(order.items[0].rx.odSph==='-2.25'&&order.customer==='Demo Buyer','Order does not snapshot prescription and address');
  assert(C.canCancel(order,now+3599999),'Cancellation closed before one hour');
  assert(!C.canCancel(order,now+3600000),'Cancellation open after one hour');
  assert(!C.canCancel(order,now-1),'Future order cancellable');
  order.status='cancelled';assert(!C.canCancel(order,now),'Cancelled order cancellable twice');
  order.status='placed';order.stage=3;assert(!C.canCancel(order,now),'Production-stage order cancellable');
  assert(!C.canCancel({stage:1},now),'Legacy order without timestamp cancellable');
  var rejected=false;try{C.createOrder([],tier,false,address,{code:'USD',rate:1},now,'X');}catch(e){rejected=true;}assert(rejected,'Empty order accepted');
  rejected=false;try{C.createOrder([{qty:0,unitUsd:4}],tier,false,address,{code:'USD',rate:1},now,'X');}catch(e){rejected=true;}assert(rejected,'Invalid quantity accepted');
  globalThis.commerceTestsPassed=true;
})();
