// ========== INCOME & EXPENSE ==========
let ieTab = 'income';
function initIncome(){
  const el = document.getElementById('incomeScreen');
  el.innerHTML = `
    <div class="topbar">
      <h2>আয় ও খরচ</h2>
      <div>
        <button class="btn small" onclick="showScreen('dashScreen')">ড্যাশবোর্ড</button>
      </div>
    </div>
    <div class="tabs">
      <div class="tab active" id="tabIncome" onclick="setIeTab('income')">অন্যান্য আয়</div>
      <div class="tab" id="tabExpense" onclick="setIeTab('expense')">খরচ</div>
    </div>
    <div class="card">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px">
        <input id="ieDate" type="date">
        <input id="ieSource" placeholder="উৎস / খরচের খাত">
        <input id="ieAmount" type="number" placeholder="টাকার পরিমাণ">
        <select id="ieMethod">
          <option value="cash">নগদ</option><option value="bkash">বিকাশ</option>
          <option value="nagad">নগদ</option><option value="rocket">রকেট</option>
          <option value="islami">ইসলামী ব্যাংক</option><option value="bank">ব্যাংক</option>
        </select>
        <input id="ieNote" placeholder="বিবরণ (ঐচ্ছিক)">
      </div>
      <button class="btn" onclick="addIeEntry()">+ যোগ করুন</button>
    </div>
    <div class="card">
      <input id="ieFilterDate" type="date" onchange="renderIeList()">
      <button class="btn small" onclick="document.getElementById('ieFilterDate').value='';renderIeList()">সব দেখুন</button>
      <table>
        <thead><tr><th>তারিখ</th><th>উৎস/খাত</th><th>বিবরণ</th><th>মাধ্যম</th><th>টাকা</th><th>অ্যাকশন</th></tr></thead>
        <tbody id="ieTbody"></tbody>
      </table>
      <div style="margin-top:10px;font-weight:bold">মোট: ৳<span id="ieTotal">0</span></div>
    </div>`;
  document.getElementById('ieDate').value = new Date().toISOString().slice(0,10);
  setIeTab('income');
}
function setIeTab(t){
  ieTab = t;
  document.getElementById('tabIncome').classList.toggle('active', t==='income');
  document.getElementById('tabExpense').classList.toggle('active', t==='expense');
  document.getElementById('ieSource').placeholder = t==='income' ? 'উৎস (কমিশন, ধার আদায়...)' : 'খরচের খাত (ভাড়া, বিল...)';
  renderIeList();
}
function renderIeList(){
  const arr = ieTab==='income' ? incomes : expenses;
  const filterDate = document.getElementById('ieFilterDate').value;
  const tbody = document.getElementById('ieTbody');
  tbody.innerHTML='';
  let total=0;
  arr.filter(x => !filterDate || x.date===filterDate).forEach(x=>{
    total += Number(x.amount)||0;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${x.date||''}</td><td>${x.source||''}</td><td>${x.note||''}</td>
      <td>${x.method||''}</td><td>৳${x.amount||0}</td>
      <td><button class="btn small danger" onclick="deleteIeEntry('${ieTab==='income'?'incomes':'expenses'}','${x.id}')">ডিলিট</button></td>`;
    tbody.appendChild(tr);
  });
  document.getElementById('ieTotal').innerText = total;
}
async function addIeEntry(){
  const date = document.getElementById('ieDate').value || new Date().toISOString().slice(0,10);
  const source = document.getElementById('ieSource').value.trim();
  const amount = Number(document.getElementById('ieAmount').value)||0;
  const method = document.getElementById('ieMethod').value;
  const note = document.getElementById('ieNote').value.trim();
  if(!source||!amount){ alert('উৎস/খাত ও পরিমাণ দিন'); return; }
  const col = ieTab==='income' ? 'incomes' : 'expenses';
  await db.collection(col).add({ date, source, amount, method, note, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
  ['ieSource','ieAmount','ieNote'].forEach(x=>document.getElementById(x).value='');
  await loadAllData(); renderIeList();
}
async function deleteIeEntry(col, id){
  if(!confirm('মুছে ফেলবেন?')) return;
  await db.collection(col).doc(id).delete();
  await loadAllData(); renderIeList();
}

// ========== REPORTS ==========
let reportTab = 'daily';
function initReports(){
  const el = document.getElementById('reportsScreen');
  el.innerHTML = `
    <div class="topbar">
      <h2>রিপোর্ট ও ডেইলি লেজার</h2>
      <div>
        <button class="btn small" onclick="showScreen('dashScreen')">ড্যাশবোর্ড</button>
      </div>
    </div>
    <div class="card">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <div><label style="font-size:12px;color:var(--muted)">শুরুর তারিখ</label><input id="repFrom" type="date"></div>
        <div><label style="font-size:12px;color:var(--muted)">শেষ তারিখ</label><input id="repTo" type="date"></div>
      </div>
      <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
        <button class="btn small" onclick="setRepToday()">আজ</button>
        <button class="btn small" onclick="setRepMonth()">এই মাস</button>
        <button class="btn small" onclick="renderReport()">রিপোর্ট দেখুন</button>
        <button class="btn small warn" onclick="printFullReport()">🖨️ সব রিপোর্ট প্রিন্ট</button>
      </div>
    </div>
    <div class="tabs">
      <div class="tab active" onclick="setRepTab('daily',this)">ডেইলি লেজার</div>
      <div class="tab" onclick="setRepTab('sales',this)">সেলস</div>
      <div class="tab" onclick="setRepTab('profit',this)">লাভ</div>
      <div class="tab" onclick="setRepTab('expense',this)">খরচ</div>
      <div class="tab" onclick="setRepTab('income',this)">আয়</div>
      <div class="tab" onclick="setRepTab('due',this)">বাকি</div>
      <div class="tab" onclick="setRepTab('duePaid',this)">বাকি আদায়</div>
      <div class="tab" onclick="setRepTab('mobile',this)">মোবাইল/রিচার্জ</div>
      <div class="tab" onclick="setRepTab('all',this)">সব একত্রে</div>
    </div>
    <div id="reportArea"></div>`;
  setRepToday();
}
function setRepToday(){
  const t = new Date().toISOString().slice(0,10);
  document.getElementById('repFrom').value = t;
  document.getElementById('repTo').value = t;
  renderReport();
}
function setRepMonth(){
  const now = new Date();
  const m = now.toISOString().slice(0,7);
  document.getElementById('repFrom').value = m+'-01';
  const last = new Date(now.getFullYear(), now.getMonth()+1, 0).toISOString().slice(0,10);
  document.getElementById('repTo').value = last;
  renderReport();
}
function setRepTab(t, el){
  reportTab = t;
  document.querySelectorAll('#reportsScreen .tab').forEach(x=>x.classList.remove('active'));
  el.classList.add('active');
  renderReport();
}
function inRepRange(date){
  const f = document.getElementById('repFrom').value;
  const to = document.getElementById('repTo').value;
  if(!f && !to) return true;
  return (!f || date>=f) && (!to || date<=to);
}
function renderReport(){
  const area = document.getElementById('reportArea');
  if(reportTab==='daily') repDaily(area);
  else if(reportTab==='sales') repSales(area);
  else if(reportTab==='profit') repProfit(area);
  else if(reportTab==='expense') repExpense(area);
  else if(reportTab==='income') repIncome(area);
  else if(reportTab==='due') repDue(area);
  else if(reportTab==='duePaid') repDuePaid(area);
  else if(reportTab==='mobile') repMobile(area);
  else if(reportTab==='all') repAll(area);
}
function repDaily(area){
  const fSales = sales.filter(s=>inRepRange(s.date));
  const fInc = incomes.filter(x=>inRepRange(x.date));
  const fExp = expenses.filter(x=>inRepRange(x.date));
  let prodSale=0, servSale=0, legacySale=0;
  fSales.forEach(s=>{
    if(s.items){ s.items.forEach(it=>{ if(it.type==='product') prodSale += Number(it.total)||0; else servSale += Number(it.total)||0; }); }
    else legacySale += Number(s.total)||0;
  });
  const totalSale = prodSale+servSale+legacySale;
  const otherIncome = fInc.reduce((a,b)=>a+(Number(b.amount)||0),0);
  const totalExpense = fExp.reduce((a,b)=>a+(Number(b.amount)||0),0);
  const dueCollected = fInc.filter(x=>x.source==='বাকি আদায়').reduce((a,b)=>a+(Number(b.amount)||0),0);
  area.innerHTML = `<div class="stats">
    <div class="stat"><h4>প্রোডাক্ট বিক্রি</h4><p>৳${prodSale}</p></div>
    <div class="stat"><h4>সার্ভিস বিক্রি</h4><p>৳${servSale}</p></div>
    <div class="stat"><h4>মোট বিক্রি</h4><p>৳${totalSale}</p></div>
    <div class="stat"><h4>অন্যান্য আয়</h4><p>৳${otherIncome}</p></div>
    <div class="stat"><h4>মোট খরচ</h4><p>৳${totalExpense}</p></div>
    <div class="stat"><h4>বাকি আদায়</h4><p>৳${dueCollected}</p></div>
    <div class="stat"><h4>নিট ক্যাশ</h4><p>৳${totalSale+otherIncome-totalExpense}</p></div>
  </div>`;
}
function repSales(area){
  const f = sales.filter(s=>inRepRange(s.date));
  let rows='';
  f.forEach(s=>{
    if(s.items){
      s.items.forEach(it=>{
        rows += `<tr><td>${s.date}</td><td>${s.time||''}</td><td>${s.customer||''}</td>
          <td>${it.type==='product'?'প্রোডাক্ট':'সার্ভিস'}</td><td>${it.product}</td>
          <td>${it.qty}</td><td>৳${it.price}</td><td>৳${it.total}</td></tr>`;
      });
    } else {
      rows += `<tr><td>${s.date}</td><td>${s.time||''}</td><td>${s.customer||''}</td>
        <td>—</td><td>${s.product||''}</td><td>${s.qty||1}</td>
        <td>৳${s.price||0}</td><td>৳${s.total||0}</td></tr>`;
    }
  });
  area.innerHTML = `<div class="card"><h3>সেলস রিপোর্ট</h3><table>
    <thead><tr><th>তারিখ</th><th>সময়</th><th>কাস্টমার</th><th>ধরন</th><th>আইটেম</th><th>Qty</th><th>দর</th><th>মোট</th></tr></thead>
    <tbody>${rows||'<tr><td colspan="8">কোনো ডাটা নেই</td></tr>'}</tbody></table></div>`;
}
function repProfit(area){
  const f = sales.filter(s=>inRepRange(s.date));
  const map = {};
  f.forEach(s=>{
    const items = s.items || [{ product:s.product, qty:s.qty||1, price:s.price||0, total:s.total||0, buyPrice:s.unitCostAtSale||0, type:'product' }];
    items.forEach(it=>{
      const key = it.product;
      if(!map[key]) map[key] = { qty:0, sell:0, cost:0 };
      map[key].qty += Number(it.qty)||0;
      map[key].sell += Number(it.total)||0;
      map[key].cost += (Number(it.buyPrice)||0)*(Number(it.qty)||0);
    });
  });
  let rows='';
  Object.keys(map).forEach(k=>{
    const m = map[k]; const profit = m.sell-m.cost;
    rows += `<tr><td>${k}</td><td>${m.qty}</td><td>৳${m.sell}</td><td>৳${m.cost}</td><td>৳${profit}</td></tr>`;
  });
  area.innerHTML = `<div class="card"><h3>লাভের রিপোর্ট (প্রতি প্রোডাক্ট)</h3><table>
    <thead><tr><th>প্রোডাক্ট</th><th>বিক্রি Qty</th><th>বিক্রি মূল্য</th><th>ক্রয় খরচ</th><th>লাভ</th></tr></thead>
    <tbody>${rows||'<tr><td colspan="5">কোনো ডাটা নেই</td></tr>'}</tbody></table></div>`;
}
function repExpense(area){
  const f = expenses.filter(x=>inRepRange(x.date));
  const rows = f.map(x=>`<tr><td>${x.date}</td><td>${x.source||''}</td><td>${x.note||''}</td><td>৳${x.amount||0}</td></tr>`).join('');
  area.innerHTML = `<div class="card"><h3>খরচের রিপোর্ট</h3><table><thead><tr><th>তারিখ</th><th>খাত</th><th>বিবরণ</th><th>টাকা</th></tr></thead><tbody>${rows||'<tr><td colspan="4">কোনো ডাটা নেই</td></tr>'}</tbody></table></div>`;
}
function repIncome(area){
  const f = incomes.filter(x=>inRepRange(x.date));
  const rows = f.map(x=>`<tr><td>${x.date}</td><td>${x.source||''}</td><td>${x.note||''}</td><td>৳${x.amount||0}</td></tr>`).join('');
  area.innerHTML = `<div class="card"><h3>আয়ের রিপোর্ট</h3><table><thead><tr><th>তারিখ</th><th>উৎস</th><th>বিবরণ</th><th>টাকা</th></tr></thead><tbody>${rows||'<tr><td colspan="4">কোনো ডাটা নেই</td></tr>'}</tbody></table></div>`;
}
function repDue(area){
  const f = dues.filter(x=>inRepRange(x.date));
  const rows = f.map(x=>{
    const rem = (Number(x.amount)||0)-(Number(x.paid)||0);
    return `<tr><td>${x.date}</td><td>${x.customer||''}</td><td>৳${x.amount||0}</td><td>৳${x.paid||0}</td><td>৳${rem}</td></tr>`;
  }).join('');
  area.innerHTML = `<div class="card"><h3>বাকির রিপোর্ট</h3><table><thead><tr><th>তারিখ</th><th>কাস্টমার</th><th>মোট বাকি</th><th>পরিশোধ</th><th>বকেয়া</th></tr></thead><tbody>${rows||'<tr><td colspan="5">কোনো ডাটা নেই</td></tr>'}</tbody></table></div>`;
}
function repDuePaid(area){
  const f = dues.filter(x=>inRepRange(x.date) && (x.payments||[]).length);
  let rows='';
  f.forEach(x=>{ (x.payments||[]).forEach(p=>{ rows += `<tr><td>${p.date}</td><td>${x.customer||''}</td><td>৳${p.amount||0}</td><td>${p.method||''}</td></tr>`; }); });
  area.innerHTML = `<div class="card"><h3>বাকি আদায়ের রিপোর্ট</h3><table><thead><tr><th>তারিখ</th><th>কাস্টমার</th><th>আদায়</th><th>মাধ্যম</th></tr></thead><tbody>${rows||'<tr><td colspan="4">কোনো ডাটা নেই</td></tr>'}</tbody></table></div>`;
}
function repMobile(area){
  const f = sales.filter(s=>inRepRange(s.date) && (s.payMethod==='bkash'||s.payMethod==='nagad'||s.payMethod==='rocket'||s.payMethod==='islami'));
  const rows = f.map(s=>`<tr><td>${s.date}</td><td>${s.id}</td><td>${s.payMethod}</td><td>৳${s.total||0}</td></tr>`).join('');
  area.innerHTML = `<div class="card"><h3>মোবাইল/রিচার্জ ও ব্যাংক লেনদেন</h3><table><thead><tr><th>তারিখ</th><th>ইনভয়েস</th><th>মাধ্যম</th><th>টাকা</th></tr></thead><tbody>${rows||'<tr><td colspan="4">কোনো ডাটা নেই</td></tr>'}</tbody></table></div>`;
}
function repAll(area){
  const wrap = document.createElement('div');
  ['daily','sales','profit','expense','income','due','duePaid','mobile'].forEach(t=>{
    const div = document.createElement('div');
    const temp = document.createElement('div');
    const oldTab = reportTab;
    reportTab = t;
    if(t==='daily') repDaily(temp);
    else if(t==='sales') repSales(temp);
    else if(t==='profit') repProfit(temp);
    else if(t==='expense') repExpense(temp);
    else if(t==='income') repIncome(temp);
    else if(t==='due') repDue(temp);
    else if(t==='duePaid') repDuePaid(temp);
    else if(t==='mobile') repMobile(temp);
    reportTab = oldTab;
    div.innerHTML = temp.innerHTML;
    wrap.appendChild(div);
  });
  area.innerHTML=''; area.appendChild(wrap);
}
function printFullReport(){
  const pa = document.getElementById('receiptPrint');
  const temp = document.createElement('div');
  const oldTab = reportTab;
  reportTab = 'all';
  repAll(temp);
  reportTab = oldTab;
  pa.innerHTML = temp.innerHTML;
  pa.style.display='block';
  pa.classList.add('a4-mode');
  window.print();
  pa.style.display='none';
  pa.classList.remove('a4-mode');
  pa.innerHTML = originalReceiptHTML;
}
const originalReceiptHTML = document.getElementById('receiptPrint').innerHTML;

// ========== SETTINGS ==========
function initSettings(){
  const el = document.getElementById('settingsScreen');
  el.innerHTML = `
    <div class="topbar">
      <h2>সেটিংস</h2>
      <div>
        <button class="btn small" onclick="showScreen('dashScreen')">ড্যাশবোর্ড</button>
      </div>
    </div>
    <div class="card">
      <h3>দোকানের তথ্য</h3>
      <label>দোকানের নাম</label><input id="stName" placeholder="STUDIO CK">
      <label>ঠিকানা</label><input id="stAddress" placeholder="স্টেশন দোকান">
      <label>মোবাইল</label><input id="stPhone" placeholder="01XXXXXXXXX">
      <label>লোগো URL (ঐচ্ছিক)</label><input id="stLogo" placeholder="https://...">
    </div>
    <div class="card">
      <h3>ভাষা ও থিম</h3>
      <label>ডিফল্ট ভাষা</label>
      <select id="stLang"><option value="bn">বাংলা</option><option value="en">English</option></select>
      <label>থিম</label>
      <select id="stTheme"><option value="dark">ডার্ক</option><option value="light">লাইট</option></select>
    </div>
    <div class="card">
      <h3>প্রিন্টার</h3>
      <label>ডিফল্ট প্রিন্টার</label>
      <select id="stPrinter">
        <option value="a4">সাধারণ/A4</option>
        <option value="thermal">থার্মাল (58/80mm)</option>
      </select>
      <label>থার্মাল প্রস্থ</label>
      <select id="stThermal"><option value="58">58mm</option><option value="80">80mm</option></select>
    </div>
    <div class="card">
      <h3>ইউজার রোল</h3>
      <p style="font-size:13px;color:var(--muted)">ইমেইল: <b id="stEmail"></b></p>
      <select id="stRole"><option value="owner">মালিক</option><option value="staff">কর্মচারী</option></select>
      <button class="btn small" onclick="saveRole()">রোল সেভ</button>
    </div>
    <button class="btn" style="width:100%" onclick="saveSettings()">✅ সেটিংস সেভ করুন</button>`;
  loadSettingsData();
  if(auth.currentUser) document.getElementById('stEmail').innerText = auth.currentUser.email;
}
async function loadSettingsData(){
  const doc = await db.collection('settings').doc('shop').get();
  if(doc.exists){
    const s = doc.data();
    document.getElementById('stName').value = s.shopName||'';
    document.getElementById('stAddress').value = s.shopAddress||'';
    document.getElementById('stPhone').value = s.shopPhone||'';
    document.getElementById('stLogo').value = s.shopLogo||'';
    document.getElementById('stLang').value = s.lang||'bn';
    document.getElementById('stTheme').value = s.theme||'dark';
    document.getElementById('stPrinter').value = s.printer||'a4';
    document.getElementById('stThermal').value = s.thermalWidth||'80';
  }
  const u = auth.currentUser;
  if(u){
    const rdoc = await db.collection('users').doc(u.uid).get();
    if(rdoc.exists) document.getElementById('stRole').value = rdoc.data().role||'owner';
  }
}
async function saveRole(){
  const u = auth.currentUser; if(!u) return;
  const role = document.getElementById('stRole').value;
  await db.collection('users').doc(u.uid).set({ email:u.email, role }, { merge:true });
  alert('রোল সেভ: ' + role);
}
async function saveSettings(){
  const data = {
    shopName: document.getElementById('stName').value.trim(),
    shopAddress: document.getElementById('stAddress').value.trim(),
    shopPhone: document.getElementById('stPhone').value.trim(),
    shopLogo: document.getElementById('stLogo').value.trim(),
    lang: document.getElementById('stLang').value,
    theme: document.getElementById('stTheme').value,
    printer: document.getElementById('stPrinter').value,
    thermalWidth: document.getElementById('stThermal').value,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };
  await db.collection('settings').doc('shop').set(data, { merge:true });
  localStorage.setItem('lang', data.lang);
  localStorage.setItem('theme', data.theme);
  localStorage.setItem('receiptMode', data.printer);
  document.getElementById('rShop').innerText = data.shopName || 'STUDIO CK';
  alert('✅ সেটিংস সেভ হয়েছে!');
}

// ========== BACKUP & RESTORE ==========
function initBackup(){
  const el = document.getElementById('backupScreen');
  el.innerHTML = `
    <div class="topbar">
      <h2>ব্যাকআপ ও রিস্টোর</h2>
      <div>
        <button class="btn small" onclick="showScreen('dashScreen')">ড্যাশবোর্ড</button>
      </div>
    </div>
    <div class="card">
      <h3>📥 ব্যাকআপ ডাউনলোড</h3>
      <p style="font-size:13px;color:var(--muted)">সব ডাটা একটি JSON ফাইলে সেভ হবে।</p>
      <button class="btn" onclick="downloadBackup()">ব্যাকআপ ডাউনলোড</button>
    </div>
    <div class="card">
      <h3>📤 পুরনো ব্যাকআপ রিস্টোর</h3>
      <p style="font-size:13px;color:var(--muted)">পুরনো STUDIO_CK_Backup JSON ফাইল সিলেক্ট করুন।</p>
      <input type="file" id="restoreFile" accept=".json" onchange="previewRestore()">
      <div id="restorePreview" style="font-size:13px;color:var(--accent);margin-top:8px"></div>
      <button class="btn warn" style="margin-top:10px" onclick="confirmRestore()">রিস্টোর শুরু করুন</button>
    </div>`;
  parsedRestoreData = null;
}
let parsedRestoreData = null;
async function downloadBackup(){
  const cols = ['products','sales','purchases','services','expenses','incomes','dues','settings','stockLogs'];
  const backup = {};
  for(const c of cols){
    const snap = await db.collection(c).get();
    backup[c] = snap.docs.map(d=>({ id:d.id, ...d.data() }));
  }
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type:'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `STUDIO_CK_Backup_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}
async function previewRestore(){
  const file = document.getElementById('restoreFile').files[0];
  const info = document.getElementById('restorePreview');
  if(!file){ info.innerText=''; parsedRestoreData=null; return; }
  try {
    const text = await file.text();
    parsedRestoreData = JSON.parse(text);
    const sales = parsedRestoreData.sales || [];
    const purchases = parsedRestoreData.purchases || [];
    info.innerText = `পাওয়া গেছে: বিক্রি ${sales.length}টি, ক্রয় ${purchases.length}টি`;
  } catch(e){
    info.innerText = '❌ ফাইল পড়া যায়নি: '+e.message;
    parsedRestoreData = null;
  }
}
async function confirmRestore(){
  if(!parsedRestoreData){ alert('আগে JSON ফাইল সিলেক্ট করুন'); return; }
  const sales = parsedRestoreData.sales || [];
  const purchases = parsedRestoreData.purchases || [];
  if(!sales.length && !purchases.length){ alert('sales বা purchases নেই!'); return; }

  const map = {};
  purchases.forEach(p=>{
    const key = normalizeName(p.product); if(!key) return;
    if(!map[key]) map[key]={name:(p.product||'').trim(),category:p.category||'অন্যান্য',buyPrice:0,sellPrice:0,stock:0,variants:[]};
    map[key].buyPrice = Number(p.buyPrice)||map[key].buyPrice;
    map[key].sellPrice = Number(p.sellPrice)||map[key].sellPrice;
    map[key].stock += Number(p.qty)||0;
    if(p.category) map[key].category = p.category;
  });
  sales.forEach(s=>{ const key = normalizeName(s.product); if(map[key]) map[key].stock -= Number(s.qty)||0; });

  if(!confirm(`রিস্টোর প্রিভিউ:\nপ্রোডাক্ট: ${Object.keys(map).length}টি\nবিক্রি: ${sales.length}টি\nক্রয়: ${purchases.length}টি\n\nএগিয়ে যাবেন?`)) return;

  const ops = [];
  for(const key in map){
    ops.push({ col:'products', id:null, data:{ ...map[key], normName:key, restored:true } });
  }
  purchases.forEach(p=>{
    ops.push({ col:'purchases', id:p.id||null, data:{ id:p.id, date:p.date, time:p.time, memo:p.memo||'', product:p.product, category:p.category||'অন্যান্য', supplier:p.supplier||'', qty:Number(p.qty)||0, buyPrice:Number(p.buyPrice)||0, sellPrice:Number(p.sellPrice)||0, total:Number(p.total)||0, restored:true } });
  });
  sales.forEach(s=>{
    ops.push({ col:'sales', id:s.id||null, data:{ id:s.id, date:s.date, time:s.time, customer:s.customer||'সাধারণ ক্রেতা', product:s.product, qty:Number(s.qty)||0, price:Number(s.price)||0, total:Number(s.total)||0, cogsTotal:Number(s.cogsTotal)||0, unitCostAtSale:Number(s.unitCostAtSale)||0, costSnapshotSource:s.costSnapshotSource||'', restored:true } });
  });

  const CHUNK = 450;
  for(let i=0;i<ops.length;i+=CHUNK){
    const batch = db.batch();
    ops.slice(i,i+CHUNK).forEach(op=>{
      const ref = op.id ? db.collection(op.col).doc(op.id) : db.collection(op.col).doc();
      batch.set(ref, op.data, { merge:true });
    });
    await batch.commit();
  }
  alert('✅ রিস্টোর সম্পন্ন! এখন Products পেজে "রিস্টোর ডাটা থেকে প্রোডাক্ট তৈরি করুন" চাপুন।');
  document.getElementById('restoreFile').value='';
  document.getElementById('restorePreview').innerText='';
  parsedRestoreData=null;
  await loadAllData();
}

// ========== INIT ==========
window.addEventListener('load', ()=>{
  if(localStorage.getItem('theme')==='light') document.body.classList.add('light');
});
</script>
</body>
</html>