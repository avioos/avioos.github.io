/* AVIO OS - DEV speed layer (frontend only).
   Loaded after the app script. Does not change what any screen shows:
   1) paints a skeleton instead of a blank page while bootstrap runs
   2) renders the last known data from localStorage immediately, then refreshes
   3) fetches the calendar's three lists in parallel instead of one after another
   4) drops duplicate identical reads that are already in flight
   5) prefetches the common lists in the background so the first tap is instant */
(function () {
  var BS_KEY = 'avio_dev_bs';

  function jget(k) { try { var s = localStorage.getItem(k); return s ? JSON.parse(s) : null } catch (e) { return null } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }

  function skel() {
    var m = document.getElementById('main');
    if (!m || (m.innerHTML || '').trim()) return;
    var k = '';
    for (var i = 0; i < 4; i++) k += '<div class="k"><div class="sk" style="width:60%;height:10px"></div><div class="sk" style="width:85%;height:20px;margin-top:8px"></div></div>';
    m.innerHTML = '<div class="top"><div><div class="sk" style="width:130px;height:22px"></div><div class="sk" style="width:70px;height:12px;margin-top:8px"></div></div></div>' +
      '<div class="kp">' + k + '</div>' +
      '<div class="card"><div class="sk" style="width:35%"></div><div class="sk" style="width:90%;margin-top:10px"></div><div class="sk" style="width:78%;margin-top:10px"></div><div class="sk" style="width:84%;margin-top:10px"></div></div>';
  }

  function ownerBits() {
    try {
      if (!B || !B.user || B.user.Role != 'Owner') return;
      if (!document.getElementById('usl')) {
        var a = document.createElement('a'); a.id = 'usl'; a.textContent = ' · ' + B_T('المستخدمين', 'Users'); a.onclick = usersView;
        var side = document.querySelector('#side .bt'); if (side) side.appendChild(a);
        var a2 = document.createElement('a'); a2.id = 'inl'; a2.textContent = ' · ' + B_T('صفحات الاستقبال', 'Intake'); a2.onclick = intakeM;
        if (side) side.appendChild(a2);
      }
    } catch (e) { }
  }

  function paintFromCache(c) {
    try {
      B = c; PRE = c.dash || null;
      nav(home5_(c.user.Role));
      ownerBits();
      updChip(1, c._t || Date.now());
      return true;
    } catch (e) { return false }
  }

  /* 1 + 2: skeleton now, cached dashboard as soon as the cache is readable */
  skel();
  var cached = jget(BS_KEY);
  if (!B && cached && cached.user && cached.user.User_ID) {
    paintFromCache(cached);
    var iv = setInterval(function () { if (B !== cached) { updChip(0); clearInterval(iv) } }, 400);
    setTimeout(function () { clearInterval(iv); updChip(0) }, 15000);
  }
  /* never show one user's cached dashboard to the next person who signs in */
  var _doLogin = window.doLogin;
  window.doLogin = function () { try { localStorage.removeItem(BS_KEY) } catch (e) { } return _doLogin.apply(null, arguments) };
  var _logout = window.logout;
  window.logout = function () { try { localStorage.removeItem(BS_KEY) } catch (e) { } return _logout.apply(null, arguments) };

  /* the app's own boot call runs before this file loads, so also capture whatever
     bootstrap result the page is already holding */
  if (B && B.user) jset(BS_KEY, B);
  else {
    var ivB = setInterval(function () { if (B && B.user) { jset(BS_KEY, B); clearInterval(ivB) } }, 300);
    setTimeout(function () { clearInterval(ivB) }, 20000);
  }

  var _start = window.start;
  window.start = function () {
    var c = jget(BS_KEY);
    if (c && c.user && c.user.User_ID) paintFromCache(c);
    call('bootstrap', {}, function (b) {
      if (!b || !b.user) return;
      var page = ST.page;
      B = b; PRE = b.dash || null;
      jset(BS_KEY, b);
      ownerBits();
      nav(page || home5_(b.user.Role));
      updChip(0);
      prefetch();
    });
  };

  /* 3: calendar - three lists in parallel instead of a waterfall */
  window.vCal = function () {
    if (!CAL) CAL = { y: 0, m: 0 };
    if (!B || !B.user) return;
    var own = B.user.Role == 'Owner' || B.user.Role == 'Admin';
    var m = document.getElementById('main');
    if (m) m.innerHTML = '<div class="sk" style="width:55%"></div><div class="sk" style="width:85%"></div><div class="sk" style="width:70%"></div>';
    var left = own ? 3 : 2, evs = null, tks = null, pos = [];
    function done() { if (--left > 0) return; CAL.evs = evs; CAL.tks = tks; CAL.pos = pos; drawCal(); }
    call('listEvents', { lite: 1 }, function (r) { evs = r; done() });
    call('listTasks', { open: true }, function (r) { tks = r; done() });
    if (own) call('listPOs', {}, function (r) { pos = r || []; done() });
  };

  /* 4: one request for identical concurrent reads */
  var inflight = {};
  var _rpc = window.rpc;
  window.rpc = function (m, p, tk, ok, fail) {
    var write = false;
    try { write = _isWrite(m) } catch (e) { }
    if (write) return _rpc(m, p, tk, ok, fail);
    var k = m + '|' + JSON.stringify(p || {});
    if (inflight[k]) { inflight[k].push(ok); return; }
    inflight[k] = [ok];
    _rpc(m, p, tk, function (r) {
      var cbs = inflight[k] || []; delete inflight[k];
      for (var i = 0; i < cbs.length; i++) { try { cbs[i](r) } catch (e) { } }
    }, function (e) { delete inflight[k]; if (fail) fail(e) });
  };

  /* 5: warm the common lists in the background so taps hit cache */
  var PF = [['listLeads', {}], ['listClients', {}], ['listEvents', {}], ['listQuotes', {}], ['listTasks', {}], ['listFinance', { limit: 100 }]];
  var pfBusy = false;
  function prefetch() {
    if (pfBusy || !B || !TK || !B.user) return;
    pfBusy = true;
    var i = 0;
    function step() {
      if (i >= PF.length) { pfBusy = false; return; }
      var it = PF[i++];
      var ck = 'avio_dev_c_' + it[0] + '_' + B.user.User_ID + '_' + JSON.stringify(it[1]);
      var fresh = false;
      try { var c = JSON.parse(localStorage.getItem(ck) || 'null'); if (c && c.t && (Date.now() - c.t) < 300000) fresh = true } catch (e) { }
      if (fresh) { setTimeout(step, 60); return; }
      var fired = false;
      var guard = setTimeout(function () { if (!fired) { fired = true; setTimeout(step, 200) } }, 12000);
      call(it[0], it[1], function () {
        if (fired) return; fired = true; clearTimeout(guard);
        setTimeout(step, 350);
      });
    }
    setTimeout(step, 700);
  }
  try { if (B && B.user) prefetch() } catch (e) { }
})();
