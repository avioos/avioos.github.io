/* AVIO DEV: payment receipt screen + send receipt/invoice to client on WhatsApp.
   Loaded after the app script; overrides pendM and confirmPayM only. No backend change. */
var PAYROW = {};
function payReceiptNums(o){
  var total = Number(o.Event_Value) || 0;
  var paid  = (Number(o.Collected) || 0) + (Number(o.Amount) || 0);
  var rem   = total - paid; if (rem < 0) rem = 0;
  return {total: total, paid: paid, rem: rem, now: Number(o.Amount) || 0};
}
function payReceiptTxt(o){
  var n = payReceiptNums(o);
  return 'AVIO — إيصال سداد\n'
    + 'العميل: ' + (o.Client_Name || '') + '\n'
    + 'المناسبة: ' + (o.Event_Name || '') + (o.Event_Date ? ' — ' + dd(o.Event_Date) : '') + '\n'
    + 'الإجمالي: ' + money(n.total) + '\n'
    + 'المدفوع: ' + money(n.paid) + '\n'
    + 'المتبقي: ' + money(n.rem) + '\n'
    + 'رقم الإيصال: ' + (o.Payment_ID || '') + '\n'
    + 'شكراً لتعاملكم معنا.';
}
function payReceipt(o){
  o = o || {};
  var n = payReceiptNums(o);
  var h = '<h2>✓ ' + B_T('تم تسجيل الدفعة','Payment recorded') + '</h2>';
  h += '<div class="card" style="margin:8px 0"><b>' + esc(o.Client_Name || '') + '</b>'
     + '<div class="sub">' + esc(o.Event_Name || '') + (o.Event_Date ? ' · ' + dd(o.Event_Date) : '') + '</div></div>';
  h += '<div class="kp">'
     + '<div class="k"><span>' + B_T('الإجمالي','Total') + '</span><b>' + money(n.total) + '</b></div>'
     + '<div class="k"><span>' + B_T('مدفوع','Paid') + '</span><b>' + money(n.paid) + '</b></div>'
     + '<div class="k r"><span>' + B_T('المتبقي','Remaining') + '</span><b>' + money(n.rem) + '</b></div>'
     + '</div>';
  h += '<div class="sub" style="margin-top:8px">' + esc(o.Payment_ID || '') + ' · ' + dd(o.Date || new Date())
     + ' · ' + esc(o.Payment_Method || '') + ' · ' + money(n.now) + '</div>';
  h += '<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">'
     + '<button class="btn" id="rc_wa">' + B_T('إرسال الفاتورة للعميل على واتساب','Send invoice to client on WhatsApp') + '</button>'
     + '<button class="btn s" id="rc_pr">' + B_T('طباعة / PDF','Print / PDF') + '</button>'
     + '<button class="btn s" onclick="closeM()">' + t('close') + '</button></div>';
  h += '<div class="sub" style="margin-top:10px">' + B_T('الرقم: ','Phone: ') + esc(o.Client_Phone || '—') + '</div>';
  openM(h, 1);
  $('rc_wa').onclick = function(){ payReceiptWA(o); };
  $('rc_pr').onclick = function(){ payReceiptPrint(o); };
}
function payReceiptWA(o){
  var num = String(o.Client_Phone || '').replace(/[^0-9]/g, '').replace(/^0/, '20');
  if (!num) { toast(B_T('مفيش رقم واتساب للعميل','No client WhatsApp number'), 1); return; }
  var url = 'https://wa.me/' + num + '?text=' + encodeURIComponent(payReceiptTxt(o));
  window.__lastWA = url;
  var w = window.open(url, '_blank');
  if (!w) { toast(B_T('المتصفح منع الفتح، جرّب تاني','Popup blocked, try again'), 1); }
}
function payReceiptPrint(o){
  var n = payReceiptNums(o);
  var html = '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>' + esc(o.Payment_ID || 'Receipt') + '</title>'
    + '<style>body{font-family:Arial,Helvetica,sans-serif;color:#111;padding:28px;max-width:720px;margin:auto}'
    + 'h1{font-size:20px;margin:0 0 4px}.sub{color:#666;font-size:12px}'
    + 'table{width:100%;border-collapse:collapse;margin-top:18px;font-size:14px}'
    + 'td,th{border-bottom:1px solid #e5e5e5;padding:9px 6px;text-align:right}'
    + '.tot{font-size:16px;font-weight:700}.en{display:block;color:#888;font-size:11px;direction:ltr;text-align:right}'
    + '@media print{body{padding:0}}</style></head><body>'
    + '<h1>AVIO — إيصال سداد <span class="en">Payment receipt</span></h1>'
    + '<div class="sub">' + esc(o.Payment_ID || '') + ' · ' + dd(o.Date || new Date()) + '</div>'
    + '<table><tr><th>العميل<span class="en">Client</span></th><td>' + esc(o.Client_Name || '') + '</td></tr>'
    + '<tr><th>المناسبة<span class="en">Event / package</span></th><td>' + esc(o.Event_Name || '') + (o.Event_Date ? ' · ' + dd(o.Event_Date) : '') + '</td></tr>'
    + '<tr><th>الإجمالي<span class="en">Total</span></th><td>' + money(n.total) + '</td></tr>'
    + '<tr><th>المدفوع<span class="en">Paid to date</span></th><td>' + money(n.paid) + '</td></tr>'
    + '<tr><th>المتبقي<span class="en">Remaining</span></th><td class="tot">' + money(n.rem) + '</td></tr>'
    + '<tr><th>طريقة الدفع<span class="en">Method</span></th><td>' + esc(o.Payment_Method || '') + '</td></tr></table>'
    + '<p class="sub" style="margin-top:22px">شكراً لتعاملكم معنا · Thank you</p></body></html>';
  var f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;left:-9999px;width:0;height:0;border:0';
  document.body.appendChild(f);
  f.onload = function(){ try { f.contentWindow.focus(); f.contentWindow.print(); } catch(e) {} };
  f.srcdoc = html;
}

window.pendM = function pendM(){call('listPendingPayments',{},function(L){PAYROW={};L.forEach(function(y){PAYROW[y.Payment_ID]=y});var h='<h2>⏳ '+B_T('مدفوعات بانتظار التأكيد','Pending payments')+'</h2>';if(!L.length)h+='<div class="sub">'+t('none')+'</div>';L.forEach(function(y){h+='<div class="card" style="margin:8px 0"><b>'+money(y.Amount)+' EGP</b>'+(y.Event_Name?' · '+esc(y.Event_Name):'')+'<div class="sub">'+esc(y.Client_Name)+' · '+esc(y.Client_Phone||'')+'</div>'+(Number(y.Event_Value)>0?'<div class="sub">'+B_T('المناسبة','Event')+' '+dd(y.Event_Date)+' · '+B_T('الإجمالي','Total')+' '+money(y.Event_Value)+' · '+B_T('مدفوع','Paid')+' '+money(y.Collected)+' · '+B_T('المتبقي','Remaining')+' '+money(y.Client_Balance)+'</div>':'')+'<div class="sub">'+esc(y.Payment_ID)+' · '+dd(y.Date)+' · '+esc(y.Payment_Method||'')+' · '+esc(y.Source||'')+(y.Payment_Ref?' · '+esc(y.Payment_Ref):'')+'</div>'+(y.Receipt_File_ID?'<button class="btn s sm" onclick="viewReceipt(\'PAYMENT\',\''+y.Payment_ID+'\')">🧾 '+B_T('الإيصال','Receipt')+'</button> ':'')+'<button class="btn sm" onclick="confirmPayM(\''+y.Payment_ID+'\','+Number(y.Amount)+',\''+esc(y.Payment_Method||'Other')+'\')">'+B_T('تأكيد','Confirm')+'</button> <button class="btn s sm" onclick="rejectPay(\''+y.Payment_ID+'\')">'+B_T('رفض','Reject')+'</button></div>'});h+='<div style="margin-top:12px"><button class="btn s" onclick="closeM()">'+t('close')+'</button></div>';openM(h,1)})};

window.confirmPayM = function confirmPayM(id,am,me){var go=function(){var h='<h2>'+B_T('تأكيد استلام','Confirm receipt')+' '+esc(id)+'</h2><label>'+t('amount')+'</label><input id="cf_am" value="'+am+'"><label>'+t('account')+'</label><select id="cf_ac">'+opts(FIN.accounts.map(function(a){return {v:a.Account_ID,l:a.Account_Name}}),LASTPAY.ac,'—')+'</select><label>'+t('method')+'</label><select id="cf_me">'+opts(['Cash','Bank Transfer','Wallet','Card','Other'],me)+'</select><div class="sub" style="margin-top:6px">'+B_T('أكد بس لو الفلوس وصلت فعلاً في الحساب','Confirm only if the money actually arrived')+'</div><div style="margin-top:12px"><button class="btn" id="cf_sv">'+B_T('تأكيد','Confirm')+'</button> <button class="btn s" onclick="pendM()">'+t('cancel')+'</button></div>';openM(h,1);$('cf_sv').onclick=function(){if(!val('cf_ac')){toast(B_T('اختار الحساب','Pick account'),1);return}var amt=Number(val('cf_am'))||Number(am),ac=val('cf_ac'),me=val('cf_me');call('confirmPayment',{Payment_ID:id,Amount:amt,Account_ID:ac,Payment_Method:me},function(){FIN=null;toast('✓ '+B_T('اتأكدت','Confirmed'));if(ST.page=='dash')vDash();var pr=PAYROW[id]||{Payment_ID:id};pr.Amount=amt;pr.Payment_Method=me;try{payReceipt(pr)}catch(e){pendM()}},this)}};if(!FIN)call('listFinance',{},function(d){FIN=d;go()});else go()};

var _payReceiptV1=payReceipt;
payReceipt=function(o){o=o||{};if(!(Number(o.Event_Value)>0)&&o.Client_ID){call('getClient',{Client_ID:o.Client_ID},function(d){var evs=((d&&d.events)||[]).slice().sort(function(a,b){return String(b.Created_At||'').localeCompare(String(a.Created_At||''))});var ev=evs[0];if(ev){o.Event_Value=ev.Event_Value;o.Collected=Math.max(0,(Number(ev.Collected)||0)-(Number(o.Amount)||0));o.Event_Name=ev.Event_Name||o.Event_Name;o.Event_Date=ev.Event_Date||o.Event_Date;}if(!o.Client_Phone&&d&&d.client){o.Client_Phone=d.client.WhatsApp||d.client.Phone;}_payReceiptV1(o);});return;}_payReceiptV1(o)};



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
    var hasEv = Number(o.Event_Value) > 0;
    var rows=[['العميل', o.Client_Name||''],
              ['رقم العميل', o.Client_Phone||'']];
    if(hasEv){ rows.push(['المناسبة', (o.Event_Name||'')+(o.Event_Date?' · '+dd(o.Event_Date):'')]);
               rows.push(['الإجمالي', money(n.total)]); }
    rows.push([hasEv?'المدفوع':'المبلغ المدفوع', money(n.paid)]);
    if(hasEv){ rows.push(['المتبقي', money(n.rem)]); }
    else { rows.push(['المناسبة','لسه متسجلتش في السيستم']); }
    rows.push(['تاريخ الدفع', dd(o.Date||new Date())]);
    rows.push(['طريقة الدفع', o.Payment_Method||'']);
    rows.push(['رقم الإيصال', o.Payment_ID||'']);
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
      try{ var a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download=f.name;
           document.body.appendChild(a); a.click();
           setTimeout(function(){ try{ URL.revokeObjectURL(a.href); a.remove(); }catch(e){} }, 4000); }catch(e){}
      payReceiptWA(o);
    }).catch(function(e){ window.__shareLog={done:'build-error:'+(e&&e.message||e)}; });
  };
  payReceiptTxt = function(o){
    var n = payReceiptNums(o);
    var hasEv = Number(o.Event_Value) > 0;
    var s = 'AVIO — إيصال سداد\n' + 'العميل: ' + (o.Client_Name || '') + '\n';
    if(hasEv){
      s += 'المناسبة: ' + (o.Event_Name || '') + (o.Event_Date ? ' — ' + dd(o.Event_Date) : '') + '\n'
         + 'الإجمالي: ' + money(n.total) + '\n' + 'المدفوع: ' + money(n.paid) + '\n' + 'المتبقي: ' + money(n.rem) + '\n';
    } else {
      s += 'المبلغ المدفوع: ' + money(n.paid) + '\n' + 'تاريخ الدفع: ' + dd(o.Date || new Date()) + '\n';
    }
    return s + 'رقم الإيصال: ' + (o.Payment_ID || '') + '\n' + 'شكراً لتعاملكم معنا.';
  };
  var _prev = payReceipt;
  payReceipt = function(o){
    o = o || {};
    ['rc_wa','rc_sh'].forEach(function(i){ var e=document.getElementById(i); if(e) e.remove(); });
    if(!(Number(o.Event_Value) > 0) && o.Client_ID){ try{ openM('<h2>⏳ ' + B_T('بجهّز الإيصال…','Preparing the receipt…') + '</h2><div class="sk" style="width:70%"></div><div class="sk" style="width:90%"></div><div class="sk" style="width:60%"></div>', 1); }catch(e){} }
    _prev(o);
    var tries = 0;
    var iv = setInterval(function(){
      tries++;
      var wa = document.getElementById('rc_wa');
      if(!wa){ if(tries > 160) clearInterval(iv); return; }
      clearInterval(iv);
      try{
        if(!document.getElementById('rc_sh')){
          var b = document.createElement('button');
          b.className='btn'; b.id='rc_sh'; b.textContent = B_T('مشاركة الإيصال','Share receipt');
          wa.parentNode.insertBefore(b, wa);
          b.onclick = function(){ payReceiptShare(o); };
        }
        if(!(Number(o.Event_Value) > 0)){
          var kp = document.querySelector('#modal .kp');
          if(kp){
            var n = payReceiptNums(o);
            kp.innerHTML = '<div class="k"><span>' + B_T('المبلغ المدفوع','Amount paid') + '</span><b>' + money(n.paid) + '</b></div>'
              + '<div class="sub" id="rc_noev" style="margin-top:6px;grid-column:1/-1">' + B_T('المناسبة لسه متسجلتش في السيستم','The event is not recorded in the system yet') + '</div>';
          }
        }
      }catch(e){}
    }, 250);
  };
})();

