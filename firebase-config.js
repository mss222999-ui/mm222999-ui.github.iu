// Common helpers — Studio CK

// Theme
function toggleTheme(){
  document.body.classList.toggle('light');
  localStorage.setItem('theme', document.body.classList.contains('light') ? 'light' : 'dark');
}
if(localStorage.getItem('theme') === 'light') document.body.classList.add('light');

// Name normalizer (common typos unified)
const ALIASES = {
  'photo':'photo','phptp':'photo','ফটো':'photo',
  'pc':'photocopy','copy':'photocopy','photocopy':'photocopy','ফটোকপি':'photocopy',
  'print':'print','primt':'print','প্রিন্ট':'print',
  'sticker':'sticker','stiker':'sticker','steker':'sticker','stikar':'sticker',
  'online':'online','onlain':'online','অনলাইন':'online',
  'ebill':'ebill','e bill':'ebill',
  'account':'account','akaunt':'account','acaunt':'account'
};
function normalizeName(name){
  const n = (name||'').trim().toLowerCase().replace(/\s+/g,' ');
  return ALIASES[n] || n;
}

// Image upload to Firebase Storage
async function uploadImage(file, folder='products'){
  if(!storage) throw new Error('Storage not initialized');
  const ext = file.name.split('.').pop();
  const path = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
  const ref = storage.ref(path);
  await ref.put(file);
  return await ref.getDownloadURL();
}

// Redirect to login if not authenticated
function requireAuth(cb){
  auth.onAuthStateChanged(u => {
    if(!u){ location.href = 'index.html'; return; }
    cb(u);
  });
}
