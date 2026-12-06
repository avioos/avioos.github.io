/* AVIO DEV v5: share-sheet sending for the payment receipt (image file + Arabic text).
   Loads after payreceipt.js. Front-end only, no backend change, no auto-redirect. */
(function(){
  function buildCanvas(o){
    var n = payReceiptNums(o);
    var W=900, H=1200;
    var c=document.createElement('canvas'); c.width=W; c.height=H;
    var x=c.getContext('2d');
    x.fillStyle='#ffffff'; x.fillRect(0,0,W,H);
    x.fillStyle='#111'; x.direction='rtl'; x.textAlign='right';
    x.font='bold 40px Arial'; x.fillText('AVIO — إيصال سداد', W-60, 110);
    x.font='22px Arial'; x.fillStyle='#666'; x.fillText('Payment receipt', W-60, 150);
    var y=250;
    var rows=[['العميل', o.Client_Name||''],
              ['المناسبة', (o.Event_Name||'')+(o.Event_Date?' · '+dd(o.Event_Date):'')],
              ['الإجمالي', money(n.total)],
              ['المدفوع', money(n.paid)],
              ['المتبقي', money(n.rem)],
              ['طريقة الدفع', o.Payment_Method||''],
              ['رقم الإيصال', o.Payment_ID||'']];
    rows.forEach(function(r){
      x.textAlign='right'; x.fillStyle='#666'; x.font='24px Arial'; x.fillText(r[0], W-60, y);
      x.textAlign='left'; x.fillStyle='#111'; x.font='bold 28px Arial'; x.fillText(String(r[1]), 60, y);
      y+=66;
    });
    x.strokeStyle='#dddddd'; x.beginPath(); x.moveTo(60, y-26); x.lineTo(W-60, y-26); x.stroke();
    x.textAlign='right'; x.fillStyle='#666'; x.font='20px Arial';
    x.fillText('شكراً لتعاملكم معنا · Thank you', W-60, H-80);
    return c;
  }
  function toFile(o){
    return new Promise(function(res,rej){
      try{
        buildCanvas(o).toBlob(function(b){
          if(!b){ rej(new Error('no blob')); return; }
          res(new File([b], 'AVIO-receipt-'+(o.Payment_ID||'receipt')+'.png', {type:'image/png'}));
        }, 'image/png');
      }catch(e){ rej(e); }
    });
  }
  window.payReceiptShare = function(o){
    o = o || {};
    var txt = payReceiptTxt(o);
    return toFile(o).then(function(f){
      window.__shareLog = {fileName:f.name, type:f.type, size:f.size, text:txt, done:'pending'};
      if(navigator.share && navigator.canShare && navigator.canShare({files:[f]})){
        return navigator.share({files:[f], text:txt, title:'AVIO — إيصال سداد'}).then(function(){
          window.__shareLog.done='shared';
        }).catch(function(e){ window.__shareLog.done='share-error:'+(e&&e.message||e); });
      }
      window.__shareLog.done='no-file-share-fallback-wa';
      payReceiptWA(o);
    }).catch(function(e){ window.__shareLog={done:'build-error:'+(e&&e.message||e)}; });
  };
  var _prev = payReceipt;
  payReceipt = function(o){
    o = o || {};
    _prev(o);
    try{
      var wa = document.getElementById('rc_wa');
      if(!wa || document.getElementById('rc_sh')) return;
      var b = document.createElement('button');
      b.className='btn'; b.id='rc_sh'; b.textContent = B_T('مشاركة الإيصال','Share receipt');
      wa.parentNode.insertBefore(b, wa);
      b.onclick = function(){ payReceiptShare(o); };
    }catch(e){}
  };
})();
