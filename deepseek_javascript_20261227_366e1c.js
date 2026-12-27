// ========== POS (বিক্রি) ==========
function initPOS(){
  const el = document.getElementById('posScreen');
  el.innerHTML = `
    <div class="topbar">
      <h2>বিক্রি (POS)</h2>
      <div>
        <button class="btn small" onclick="showScreen('dashScreen')">ড্যাশবোর্ড</button>
      </div>
    </div>
    <div class="grid2">
      <div>
        <div class="card">
          <div class="tabs">
            <div class="tab active" id="tabProducts" onclick="setPosMode('product')">প্রোডাক্ট</div>
            <div class="tab" id="tabServices" onclick="setPosMode('service')">সার্ভিস</div>
          </div>
          <input id="posSearch" placeholder="সার্চ / নাম" oninput="renderPosPicker()">
          <div id="posPicker" style="max-height:55vh;overflow:auto"></div>
        </div>
      </div>
      <div>
        <div class="card">
          <input id="posCustomer" placeholder="কাস্টমারের নাম (ঐচ্ছিক)">
          <div id="posCart" style="max-height:35vh;overflow:auto"></div>
          <div class="totals">
            <div><span>সাবটোটাল</span><span id="posSubtotal">0</span></div>
            <div><span>ডিসকাউন্ট</span><input id="posDiscount" type="number" value="0" style="width:80px" oninput="calcPosTotals()"></div>
            <div class="grand"><span>মোট</span><span id="posGrand">0</span></div>
            <div>
              <span>পেমেন্ট</span>
              <select id="posPayMethod" onchange="calcPosTotals()">
                <option value="cash">নগদ</option>
                <option value="bkash">বিকাশ</option>
                <option value="nagad">নগদ (Nagad)</option>
                <option value="rocket">রকেট</option>
                <option value="islami">ইসলামী ব্যাংক</option>
                <option value="card">কার্ড</option>
                <option value="due">বাকি</option>
              </select>
            </div>
            <div><span>পরিশোধ</span><input id="posPaid" type="number" placeholder="0" oninput="calcPosTotals()"></div>
          </div>
          <button class="btn" style="width:100%;margin-top:10px" onclick="completeSale()">✅ বিক্রি সম্পন্ন</button>
        </div>
      </div>
    </div>`;
  cart = []; posMode='product';
  renderPosPicker();
  calcPosTotals();
}
function setPosMode(m){
  posMode = m;
  document.getElementById('tabProducts').classList.toggle('active', m==='product');
  document.getElementById('tabServices').classList.toggle('active', m==='service');
  renderPosPicker();
}
function renderPosPicker(){
  const q = (document.getElementById('posSearch').value||'').toLowerCase();
  const arr = posMode==='product' ? products : services;
  const picker = document.getElementById('posPicker');
  picker.innerHTML='';
  arr.filter(x => (x.name||'').toLowerCase().includes(q)).forEach(x=>{
    const div = document.createElement('div');
    div.className='product-item';
    div.innerHTML = `<div><b>${x.name}</b><br><small style="color:var(--muted)">${x.category||''} • স্টক: ${x.stock??'-'}</small></div>
      <div>৳${x.sellPrice||0}</div>`;
    div.onclick = ()=> addToPosCart(x);
    picker.appendChild(div);
  });
}
function addToPosCart(item){
  let variant='';
  if(posMode==='product' && item.variants && item.variants.length){
    variant = prompt('ভ্যারিয়েন্ট নির্বাচন করুন: ' + item.variants.join(', '));
    if(!variant) return;
    if(!item.variants.includes(variant)){ alert('সঠিক ভ্যারিয়েন্ট দিন'); return; }
  }
  const existing = cart.find(c => c.id===item.id && c.type===posMode && (c.variant||'')===variant);
  if(existing) existing.qty++;
  else cart.push({ id:item.id, type:posMode, variant, name: variant ? `${item.name} (${variant})` : item.name, price:Number(item.sellPrice)||0, buyPrice:Number(item.buyPrice)||0, qty:1 });
  renderPosCart();
}
function renderPosCart(){
  const el = document.getElementById('posCart');
  el.innerHTML='';
  cart.forEach((c,i)=>{
    const tag = c.type==='product' ? '📦 P' : '🛠️ S';
    const row = document.createElement('div');
    row.className='cart-item';
    row.innerHTML = `<span><b>${tag}</b> ${c.name}</span>
      <span><input type="number" value="${c.qty}" min="1" style="width:55px" onchange="changePosQty(${i},this.value)">
      × ৳${c.price} = ৳${c.qty*c.price}
      <button class="btn small danger" onclick="removePosCart(${i})">×</button></span>`;
    el.appendChild(row);
  });
  calcPosTotals();
}
function changePosQty(i,val){ cart[i].qty = Math.max(1, Number(val)||1); renderPosCart(); }
function removePosCart(i){ cart.splice(i,1); renderPosCart(); }
function calcPosTotals(){
  const sub = cart.reduce((s,c)=>s+c.qty*c.price,0);
  const disc = Number(document.getElementById('posDiscount').value)||0;
  const grand = Math.max(0, sub-disc);
  document.getElementById('posSubtotal').innerText = sub;
  document.getElementById('posGrand').innerText = grand;
  const payMethod = document.getElementById('posPayMethod').value;
  if(payMethod==='due'){ document.getElementById('posPaid').value = 0; document.getElementById('posPaid').disabled = true; }
  else { document.getElementById('posPaid').disabled = false; if(!document.getElementById('posPaid').value) document.getElementById('posPaid').value = grand; }
}
async function completeSale(){
  if(!cart.length){ alert('কার্ট খালি!'); return; }
  const sub = cart.reduce((s,c)=>s+c.qty*c.price,0);
  const disc = Number(document.getElementById('posDiscount').value)||0;
  const grand = Math.max(0, sub-disc);
  const payMethod = document.getElementById('posPayMethod').value;
  const paid = payMethod==='due' ? 0 : (Number(document.getElementById('posPaid').value)||0);
  const due = grand - paid;
  const customer = document.getElementById('posCustomer').value.trim() || 'সাধারণ ক্রেতা';
  const invId = 'INV-' + Math.floor(100000 + Math.random()*900000);
  const now = new Date();
  const dateStr = now.toISOString().slice(0,10);
  const timeStr = now.toLocaleTimeString('bn-BD');

  const saleData = {
    id: invId, date: dateStr, time: timeStr, customer,
    items: cart.map(c=>({ product:c.name, variant:c.variant||'', type:c.type, qty:c.qty, price:c.price, total:c.qty*c.price, buyPrice:c.buyPrice })),
    subtotal: sub, discount: disc, total: grand, paid, due, payMethod,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  };
  await db.collection('sales').doc(invId).set(saleData);

  const batch = db.batch();
  cart.filter(c=>c.type==='product').forEach(c=>{
    batch.update(db.collection('products').doc(c.id), { stock: firebase.firestore.FieldValue.increment(-c.qty) });
  });
  cart.filter(c=>c.type==='service').forEach(c=>{
    const svc = services.find(s=>s.id===c.id);
    if(svc && Array.isArray(svc.consumption)){
      svc.consumption.forEach(rule=>{
        const needQty = (Number(rule.qtyPerUnit)||0) * c.qty;
        if(needQty>0 && rule.productId){
          batch.update(db.collection('products').doc(rule.productId), { stock: firebase.firestore.FieldValue.increment(-needQty) });
          db.collection('stockLogs').add({ date: dateStr, time: timeStr, productId: rule.productId, qty: -needQty, reason:'service_consumption', refInvoice: invId, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
        }
      });
    }
  });
  await batch.commit();

  if(due>0){
    await db.collection('dues').add({ invoice:invId, customer, amount:due, paid:0, date:dateStr, time:timeStr, status:'unpaid', payments:[], createdAt: firebase.firestore.FieldValue.serverTimestamp() });
  }

  showReceipt(saleData);
  cart=[]; renderPosCart();
  document.getElementById('posCustomer').value='';
  document.getElementById('posDiscount').value=0;
  document.getElementById('posPaid').value='';
  await loadAllData();
}
function showReceipt(s){
  document.getElementById('rInv').innerText = s.id;
  document.getElementById('rDate').innerText = s.date + ' ' + s.time;
  document.getElementById('rCust').innerText = s.customer;
  const tbl = document.getElementById('rItems');
  tbl.innerHTML = '<tr><th>আইটেম</th><th>Qty</th><th>দর</th><th>মোট</th></tr>';
  const prodItems = s.items.filter(it=>it.type==='product');
  const servItems = s.items.filter(it=>it.type==='service');
  if(prodItems.length){
    tbl.innerHTML += '<tr><td colspan="4" style="font-weight:bold;border-top:1px solid #000">প্রোডাক্ট</td></tr>';
    prodItems.forEach(it=> tbl.innerHTML += `<tr><td>${it.product}</td><td>${it.qty}</td><td>${it.price}</td><td>${it.total}</td></tr>`);
  }
  if(servItems.length){
    tbl.innerHTML += '<tr><td colspan="4" style="font-weight:bold;border-top:1px solid #000">সার্ভিস</td></tr>';
    servItems.forEach(it=> tbl.innerHTML += `<tr><td>${it.product}</td><td>${it.qty}</td><td>${it.price}</td><td>${it.total}</td></tr>`);
  }
  document.getElementById('rSub').innerText = s.subtotal;
  document.getElementById('rDisc').innerText = s.discount;
  document.getElementById('rGrand').innerText = s.total;
  document.getElementById('rPaid').innerText = s.paid;
  document.getElementById('rDue').innerText = s.due;
  const rp = document.getElementById('receiptPrint');
  rp.style.display='block';
  window.print();
  rp.style.display='none';
}

// ========== SERVICES ==========
function initServices(){
  const el = document.getElementById('servicesScreen');
  el.innerHTML = `
    <div class="topbar">
      <h2>সার্ভিস ও কনজাম্পশন</h2>
      <div>
        <button class="btn small" onclick="showScreen('dashScreen')">ড্যাশবোর্ড</button>
        <button class="btn" onclick="openServiceForm()">+ নতুন সার্ভিস</button>
      </div>
    </div>
    <div class="card">
      <table>
        <thead><tr><th>নাম</th><th>দর</th><th>কাঁচামাল (রেসিপি)</th><th>অ্যাকশন</th></tr></thead>
        <tbody id="servicesTbody"></tbody>
      </table>
    </div>
    <div class="modal hidden" id="serviceModal">
      <div class="modal-box">
        <h3 id="serviceFormTitle">নতুন সার্ভিস</h3>
        <input id="sfName" placeholder="সার্ভিসের নাম">
        <input id="sfCategory" placeholder="ক্যাটাগরি">
        <input id="sfSell" type="number" placeholder="বিক্রয় দর">
        <input id="sfUnit" placeholder="ইউনিট (পিস / কপি)">
        <h4 style="margin:12px 0 6px;color:var(--accent)">কাঁচামাল (Consumption Recipe)</h4>
        <div id="recipeBox"></div>
        <button class="btn small" onclick="addRecipeRow()">+ কাঁচামাল যোগ করুন</button>
        <div style="text-align:right;margin-top:12px">
          <button class="btn danger small" onclick="closeServiceForm()">বাতিল</button>
          <button class="btn small" onclick="saveService()">সেভ</button>
        </div>
      </div>
    </div>`;
  renderServices();
}
function renderServices(){
  const tbody = document.getElementById('servicesTbody');
  tbody.innerHTML='';
  services.forEach(s=>{
    const recipe = (s.consumption||[]).map(r=>{ const p=products.find(x=>x.id===r.productId); return `${p?p.name:'?'} × ${r.qtyPerUnit}`; }).join(', ') || '—';
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><b>${s.name||''}</b><br><small style="color:var(--muted)">${s.category||''}</small></td>
      <td>৳${s.sellPrice||0}</td><td>${recipe}</td>
      <td><button class="btn small" onclick="openServiceForm('${s.id}')">এডিট</button>
      <button class="btn small danger" onclick="deleteService('${s.id}')">ডিলিট</button></td>`;
    tbody.appendChild(tr);
  });
}
function openServiceForm(id){
  editingServiceId = id || null;
  document.getElementById('serviceModal').classList.remove('hidden');
  document.getElementById('recipeBox').innerHTML='';
  if(id){
    const s = services.find(x=>x.id===id);
    document.getElementById('serviceFormTitle').innerText='এডিট সার্ভিস';
    document.getElementById('sfName').value=s.name||'';
    document.getElementById('sfCategory').value=s.category||'';
    document.getElementById('sfSell').value=s.sellPrice||'';
    document.getElementById('sfUnit').value=s.unit||'';
    (s.consumption||[]).forEach(r=> addRecipeRow(r.productId, r.qtyPerUnit));
  } else {
    document.getElementById('serviceFormTitle').innerText='নতুন সার্ভিস';
    ['sfName','sfCategory','sfSell','sfUnit'].forEach(x=>document.getElementById(x).value='');
    addRecipeRow();
  }
}
function closeServiceForm(){ document.getElementById('serviceModal').classList.add('hidden'); }
function addRecipeRow(productId='', qty=''){
  const box = document.getElementById('recipeBox');
  const row = document.createElement('div');
  row.className='recipe-row';
  row.style.display='grid'; row.style.gridTemplateColumns='2fr 1fr auto'; row.style.gap='6px'; row.style.marginBottom='6px';
  const select = document.createElement('select');
  products.forEach(p=>{
    const opt = document.createElement('option');
    opt.value=p.id; opt.textContent=`${p.name} (স্টক: ${p.stock||0})`;
    if(p.id===productId) opt.selected=true;
    select.appendChild(opt);
  });
  const qtyInput = document.createElement('input'); qtyInput.type='number'; qtyInput.placeholder='কত ইউনিট'; qtyInput.value=qty||'';
  const delBtn = document.createElement('button'); delBtn.className='btn small danger'; delBtn.innerText='×'; delBtn.onclick=()=>row.remove();
  row.appendChild(select); row.appendChild(qtyInput); row.appendChild(delBtn);
  box.appendChild(row);
}
async function saveService(){
  const name = document.getElementById('sfName').value.trim();
  if(!name){ alert('নাম দিন'); return; }
  const consumption=[];
  document.querySelectorAll('#recipeBox .recipe-row').forEach(row=>{
    const pid = row.querySelector('select').value;
    const q = Number(row.querySelector('input').value)||0;
    if(pid && q>0) consumption.push({ productId:pid, qtyPerUnit:q });
  });
  const data = {
    name,
    category: document.getElementById('sfCategory').value.trim() || 'সার্ভিস',
    sellPrice: Number(document.getElementById('sfSell').value)||0,
    unit: document.getElementById('sfUnit').value.trim() || 'পিস',
    consumption,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };
  if(editingServiceId) await db.collection('services').doc(editingServiceId).update(data);
  else { data.createdAt = firebase.firestore.FieldValue.serverTimestamp(); await db.collection('services').add(data); }
  closeServiceForm(); await loadAllData(); renderServices();
}
async function deleteService(id){
  if(!confirm('মুছে ফেলবেন?')) return;
  await db.collection('services').doc(id).delete();
  await loadAllData(); renderServices();
}

// ========== PURCHASES ==========
function initPurchases(){
  const el = document.getElementById('purchasesScreen');
  let total=0, paid=0, due=0;
  purchases.forEach(p=>{
    const t = Number(p.total)|| (Number(p.qty)||0)*(Number(p.buyPrice)||0);
    const pd = Number(p.paid)||0;
    total+=t; paid+=pd; due+=Math.max(0,t-pd);
  });
  el.innerHTML = `
    <div class="topbar">
      <h2>স্টক ক্রয় ও সরবরাহকারী</h2>
      <div>
        <button class="btn small" onclick="showScreen('dashScreen')">ড্যাশবোর্ড</button>
        <button class="btn" onclick="openPurchaseForm()">+ নতুন ক্রয়</button>
      </div>
    </div>
    <div class="stats">
      <div class="stat"><h4>মোট ক্রয়</h4><p>৳${total}</p></div>
      <div class="stat"><h4>মোট পরিশোধ</h4><p>৳${paid}</p></div>
      <div class="stat"><h4>সরবরাহকারী বকেয়া</h4><p>৳${due}</p></div>
    </div>
    <div class="card">
      <input id="purSearch" placeholder="প্রোডাক্ট / সরবরাহকারী / মেমো সার্চ" oninput="renderPurchases()">
      <table>
        <thead><tr><th>তারিখ</th><th>প্রোডাক্ট</th><th>ক্যাটাগরি</th><th>সরবরাহকারী</th><th>Qty</th><th>ক্রয়</th><th>মোট</th><th>পরিশোধ</th><th>বাকি</th><th>অ্যাকশন</th></tr></thead>
        <tbody id="purchasesTbody"></tbody>
      </table>
    </div>
    <div class="modal hidden" id="purchaseModal">
      <div class="modal-box">
        <h3>নতুন ক্রয় এন্ট্রি</h3>
        <input id="pufProduct" placeholder="প্রোডাক্টের নাম">
        <input id="pufCategory" placeholder="ক্যাটাগরি">
        <input id="pufSupplier" placeholder="সরবরাহকারী">
        <input id="pufMemo" placeholder="মেমো নং (ঐচ্ছিক)">
        <input id="pufDate" type="date">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          <input id="pufQty" type="number" placeholder="পরিমাণ">
          <input id="pufBuy" type="number" placeholder="ক্রয়মূল্য">
        </div>
        <input id="pufSell" type="number" placeholder="বিক্রয়মূল্য">
        <input id="pufPaid" type="number" placeholder="পরিশোধ (ঐচ্ছিক)">
        <div style="text-align:right;margin-top:10px">
          <button class="btn danger small" onclick="closePurchaseForm()">বাতিল</button>
          <button class="btn small" onclick="savePurchase()">সেভ</button>
        </div>
      </div>
    </div>`;
  renderPurchases();
}
function renderPurchases(){
  const q = (document.getElementById('purSearch').value||'').toLowerCase();
  const tbody = document.getElementById('purchasesTbody');
  tbody.innerHTML='';
  purchases.filter(p => `${p.product||''} ${p.supplier||''} ${p.memo||''}`.toLowerCase().includes(q)).forEach(p=>{
    const t = Number(p.total)|| (Number(p.qty)||0)*(Number(p.buyPrice)||0);
    const pd = Number(p.paid)||0; const rem = Math.max(0,t-pd);
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${p.date||''}</td><td>${p.product||''}</td><td>${p.category||''}</td>
      <td>${p.supplier||''}</td><td>${p.qty||0}</td><td>৳${p.buyPrice||0}</td>
      <td>৳${t}</td><td>৳${pd}</td><td>৳${rem}</td>
      <td><button class="btn small danger" onclick="deletePurchase('${p.id}')">ডিলিট</button></td>`;
    tbody.appendChild(tr);
  });
}
function openPurchaseForm(){
  document.getElementById('purchaseModal').classList.remove('hidden');
  document.getElementById('pufDate').value = new Date().toISOString().slice(0,10);
}
function closePurchaseForm(){ document.getElementById('purchaseModal').classList.add('hidden'); }
async function savePurchase(){
  const product = document.getElementById('pufProduct').value.trim();
  const qty = Number(document.getElementById('pufQty').value)||0;
  const buyPrice = Number(document.getElementById('pufBuy').value)||0;
  const sellPrice = Number(document.getElementById('pufSell').value)||0;
  if(!product||!qty||!buyPrice){ alert('প্রোডাক্ট, পরিমাণ ও ক্রয়মূল্য দিন'); return; }
  const total = qty*buyPrice;
  const paid = Number(document.getElementById('pufPaid').value)||0;
  const date = document.getElementById('pufDate').value || new Date().toISOString().slice(0,10);
  const time = new Date().toLocaleTimeString('bn-BD');
  const supplier = document.getElementById('pufSupplier').value.trim() || 'অজানা';
  const category = document.getElementById('pufCategory').value.trim() || 'অন্যান্য';
  const purRef = db.collection('purchases').doc();
  await purRef.set({ id:purRef.id, date, time, memo:document.getElementById('pufMemo').value.trim(), product, category, supplier, qty, buyPrice, sellPrice, total, paid, createdAt: firebase.firestore.FieldValue.serverTimestamp() });

  const norm = normalizeName(product);
  const existing = products.find(p => (p.normName||normalizeName(p.name))===norm);
  if(existing){
    await db.collection('products').doc(existing.id).update({ stock: firebase.firestore.FieldValue.increment(qty), buyPrice, sellPrice: sellPrice||existing.sellPrice||0 });
  } else {
    await db.collection('products').add({ name:product, normName:norm, category, buyPrice, sellPrice, stock:qty, variants:[] });
  }
  closePurchaseForm();
  ['pufProduct','pufCategory','pufSupplier','pufMemo','pufQty','pufBuy','pufSell','pufPaid'].forEach(x=>document.getElementById(x).value='');
  await loadAllData(); initPurchases();
}
async function deletePurchase(id){
  if(!confirm('মুছে ফেলবেন?')) return;
  await db.collection('purchases').doc(id).delete();
  await loadAllData(); initPurchases();
}

// ========== DUES ==========
function initDues(){
  const el = document.getElementById('duesScreen');
  let total=0, paid=0, unpaid=0;
  dues.forEach(d=>{ const a=Number(d.amount)||0, p=Number(d.paid)||0; total+=a; paid+=p; unpaid+=Math.max(0,a-p); });
  el.innerHTML = `
    <div class="topbar">
      <h2>বাকির খাতা</h2>
      <div>
        <button class="btn small" onclick="showScreen('dashScreen')">ড্যাশবোর্ড</button>
        <button class="btn" onclick="openDueForm()">+ নতুন বাকি</button>
      </div>
    </div>
    <div class="stats">
      <div class="stat"><h4>মোট বাকি</h4><p>৳${total}</p></div>
      <div class="stat"><h4>মোট আদায়</h4><p>৳${paid}</p></div>
      <div class="stat"><h4>বকেয়া</h4><p>৳${unpaid}</p></div>
    </div>
    <div class="card">
      <input id="dueSearch" placeholder="কাস্টমার / ইনভয়েস / ফোন" oninput="renderDues()">
      <table>
        <thead><tr><th>তারিখ</th><th>কাস্টমার</th><th>ফোন</th><th>ইনভয়েস</th><th>মোট</th><th>পরিশোধ</th><th>বাকি</th><th>স্ট্যাটাস</th><th>অ্যাকশন</th></tr></thead>
        <tbody id="duesTbody"></tbody>
      </table>
    </div>
    <div class="modal hidden" id="dueFormModal">
      <div class="modal-box">
        <h3>নতুন বাকি এন্ট্রি</h3>
        <input id="dfCustomer" placeholder="কাস্টমারের নাম">
        <input id="dfPhone" placeholder="ফোন (ঐচ্ছিক)">
        <input id="dfAmount" type="number" placeholder="বাকির পরিমাণ">
        <input id="dfInvoice" placeholder="ইনভয়েস (ঐচ্ছিক)">
        <input id="dfDate" type="date">
        <input id="dfNote" placeholder="বিবরণ (ঐচ্ছিক)">
        <div style="text-align:right;margin-top:10px">
          <button class="btn danger small" onclick="closeDueForm()">বাতিল</button>
          <button class="btn small" onclick="saveDue()">সেভ</button>
        </div>
      </div>
    </div>
    <div class="modal hidden" id="duePayModal">
      <div class="modal-box">
        <h3>বাকি পরিশোধ</h3>
        <p>কাস্টমার: <b id="dpCustomer"></b></p>
        <p>বর্তমান বাকি: ৳<b id="dpDueNow"></b></p>
        <input id="dpAmount" type="number" placeholder="পরিশোধের পরিমাণ">
        <select id="dpMethod">
          <option value="cash">নগদ</option><option value="bkash">বিকাশ</option>
          <option value="nagad">নগদ</option><option value="rocket">রকেট</option>
          <option value="islami">ইসলামী ব্যাংক</option><option value="card">কার্ড</option>
        </select>
        <div style="text-align:right;margin-top:10px">
          <button class="btn danger small" onclick="closeDuePay()">বাতিল</button>
          <button class="btn small" onclick="confirmDuePay()">পরিশোধ নিশ্চিত করুন</button>
        </div>
      </div>
    </div>`;
  renderDues();
}
function renderDues(){
  const q = (document.getElementById('dueSearch').value||'').toLowerCase();
  const tbody = document.getElementById('duesTbody');
  tbody.innerHTML='';
  dues.filter(d => `${d.customer||''} ${d.phone||''} ${d.invoice||''}`.toLowerCase().includes(q)).forEach(d=>{
    const amt=Number(d.amount)||0, pd=Number(d.paid)||0, rem=Math.max(0,amt-pd);
    const status = pd>=amt ? 'paid' : (pd>0 ? 'partial' : 'unpaid');
    const badge = status==='paid' ? '<span class="badge-ok">পরিশোধিত</span>'
                 : status==='partial' ? '<span class="badge-low">আংশিক</span>'
                 : '<span class="badge-low">অপরিশোধিত</span>';
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${d.date||''}</td><td>${d.customer||''}</td><td>${d.phone||''}</td>
      <td>${d.invoice||''}</td><td>৳${amt}</td><td>৳${pd}</td><td>৳${rem}</td><td>${badge}</td>
      <td>${rem>0?`<button class="btn small" onclick="openDuePay('${d.id}')">পরিশোধ</button>`:''}
      <button class="btn small danger" onclick="deleteDue('${d.id}')">ডিলিট</button></td>`;
    tbody.appendChild(tr);
  });
}
function openDueForm(){
  document.getElementById('dueFormModal').classList.remove('hidden');
  document.getElementById('dfDate').value = new Date().toISOString().slice(0,10);
}
function closeDueForm(){ document.getElementById('dueFormModal').classList.add('hidden'); }
async function saveDue(){
  const customer = document.getElementById('dfCustomer').value.trim();
  const amount = Number(document.getElementById('dfAmount').value)||0;
  if(!customer||!amount){ alert('নাম ও পরিমাণ দিন'); return; }
  await db.collection('dues').add({ customer, phone:document.getElementById('dfPhone').value.trim(), amount, paid:0,
    invoice:document.getElementById('dfInvoice').value.trim(),
    date:document.getElementById('dfDate').value||new Date().toISOString().slice(0,10),
    note:document.getElementById('dfNote').value.trim(), status:'unpaid', payments:[],
    createdAt: firebase.firestore.FieldValue.serverTimestamp() });
  closeDueForm();
  ['dfCustomer','dfPhone','dfAmount','dfInvoice','dfNote'].forEach(x=>document.getElementById(x).value='');
  await loadAllData(); initDues();
}
async function deleteDue(id){
  if(!confirm('মুছে ফেলবেন?')) return;
  await db.collection('dues').doc(id).delete();
  await loadAllData(); initDues();
}
function openDuePay(id){
  payingDueId = id;
  const d = dues.find(x=>x.id===id);
  document.getElementById('dpCustomer').innerText = d.customer||'';
  const rem = (Number(d.amount)||0)-(Number(d.paid)||0);
  document.getElementById('dpDueNow').innerText = rem;
  document.getElementById('dpAmount').value = rem;
  document.getElementById('duePayModal').classList.remove('hidden');
}
function closeDuePay(){ document.getElementById('duePayModal').classList.add('hidden'); payingDueId=null; }
async function confirmDuePay(){
  if(!payingDueId) return;
  const d = dues.find(x=>x.id===payingDueId);
  const payAmt = Number(document.getElementById('dpAmount').value)||0;
  if(payAmt<=0){ alert('সঠিক পরিমাণ দিন'); return; }
  const newPaid = (Number(d.paid)||0)+payAmt;
  const total = Number(d.amount)||0;
  const status = newPaid>=total ? 'paid' : 'partial';
  const now = new Date();
  const payment = { date: now.toISOString().slice(0,10), time: now.toLocaleTimeString('bn-BD'), amount: payAmt, method: document.getElementById('dpMethod').value };
  await db.collection('dues').doc(payingDueId).update({ paid:newPaid, status, payments: firebase.firestore.FieldValue.arrayUnion(payment) });
  await db.collection('incomes').add({ date:payment.date, source:'বাকি আদায়', note:`${d.customer} - ${d.invoice||''}`, amount:payAmt, method:payment.method, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
  closeDuePay(); await loadAllData(); initDues();
}