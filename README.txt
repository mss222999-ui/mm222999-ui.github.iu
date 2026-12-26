STUDIO CK — আপডেট করা সফটওয়্যার

আপনার পুরোনো data.json অপরিবর্তিত রাখা হয়েছে। কোনো বিক্রয়, ক্রয়, স্টক বা বাকি হিসাব মুছে ফেলা হয়নি।

শুরু করার সহজ নিয়ম:
1) ZIP ফাইলটি Extract করুন (সব ফাইল একই ফোল্ডারে রাখবেন)।
2) START_STUDIO_CK.bat-এ ডাবল ক্লিক করুন। সফটওয়্যার ব্রাউজারে খুলবে।
3) প্রথমবার Windows চালু হলেই সার্ভার চালু করতে চাইলে ENABLE_AUTO_START.bat-এ একবার ডাবল ক্লিক করুন। এরপর Windows চালু হলে সফটওয়্যার সার্ভার নিজে চালু হবে।
4) Auto-start বন্ধ করতে DISABLE_AUTO_START.bat চালান।

আপডেট:
- বাকি খাতায় একই ফোন নম্বরের (ফোন না থাকলে একই নামের) সব বাকি এক কাস্টমারের অধীনে যোগ হয়ে দেখাবে।
- কাস্টমারের বিস্তারিত খুললে তারিখভিত্তিক বিল ও জমার হিসাব দেখা যাবে।
- এক জায়গা থেকে কাস্টমারের সম্মিলিত বাকি টাকা জমা নিলে পুরোনো বাকি আগে সমন্বয় হবে; সংশ্লিষ্ট ইনভয়েসের জমা/বাকি হিসাবও আপডেট হবে।
- Cash Memo-তে স্টক তালিকায় থাকা পণ্য বিক্রির সময় পর্যাপ্ত স্টক না থাকলে বিক্রি আটকে দেবে; এডিটের সময় আগের বিক্রিত পরিমাণ সমন্বয় করবে।
- Multi-product Invoice-এ পণ্যের স্টক কমবে; সার্ভিস বিক্রিতে স্টক কমবে না।
- সার্ভার আগে থেকেই চালু থাকলে দ্বিতীয় সার্ভার না খুলে বিদ্যমান সফটওয়্যার খুলবে।

গুরুত্বপূর্ণ:
- Python 3 ইনস্টল থাকা প্রয়োজন। Python না থাকলে প্রথমে Python ইনস্টল করতে হবে।
- সফটওয়্যার ব্যবহার করার সময় data.json এবং অন্য ফাইল একই ফোল্ডারে রাখবেন।
- ZIP Extract করার পর পুরোনো সফটওয়্যারের ফোল্ডারের ওপর সরাসরি কপি করবেন না। নতুন ফোল্ডার থেকে চালান।
- প্রথম চালুর আগে data.json-এর একটি কপি আলাদা জায়গায় ব্যাকআপ রাখুন।
- কম্পিউটারে একাধিক দোকানের ডেটা থাকলে এই data.json-টি অন্য দোকানের সফটওয়্যারে ব্যবহার করবেন না।


নতুন আপডেট (2026-12-20):
- ইনভয়েস নম্বর ম্যানুয়ালি দেওয়া ও ডুপ্লিকেট যাচাই।
- ইনভেন্টরিতে না থাকা ইনভয়েস আইটেম সার্ভিস হিসেবে গণ্য হবে; স্টক কমবে না।
- একই ক্রয় মেমোতে একাধিক পণ্য যোগ করা যায় (+ আরেকটি পণ্য), প্রতিটি পণ্য আলাদা পুরোনো-ফরম্যাট purchase record হিসেবে সংরক্ষিত হয়।
- ইনভয়েসে কাস্টমার প্রদত্ত টাকা, ফেরত/চেঞ্জ এবং বকেয়া দেখায় ও প্রিন্ট হয়।
- মাসিক রিপোর্টে Product Profit, Service Income, Total Income, Total Expense ও Net Profit/Loss যোগ হয়েছে।
- প্রিন্ট CSS-এ অপ্রয়োজনীয় পেজ/ফাঁকা পৃষ্ঠা কমানোর সংশোধন।
সতর্কতা: বিদ্যমান ইনভয়েসের নম্বর/লাইন সম্পাদনা স্ক্রিন এই প্যাচে যোগ করা হয়নি; নতুন ইনভয়েস সেভের আগে নম্বর সম্পাদনা করা যাবে। Product Profit পুরোনো রেকর্ডের ক্ষেত্রে বর্তমান স্টকের buyPrice দিয়ে আনুমানিক হিসাব হতে পারে; নতুন ইনভয়েসে buyPrice snapshot রাখা হয়।


============================================================
STUDIO CK UPDATE — PURCHASE SEARCH & PROFIT/LOSS
Date: 2026-12-21
============================================================

নতুন সংযোজন:
1. ক্রয় ইতিহাসে পণ্যের নাম, ক্যাটাগরি, সাপ্লায়ার, মেমো/বিল,
   তারিখের সীমা, পরিমাণ এবং একক ক্রয়দর দিয়ে ফিল্টার/সার্চ।
2. প্রতিটি ক্রয় এন্ট্রির বিস্তারিত দেখা, এডিট এবং ডিলিট।
3. ক্রয় এডিট/ডিলিটের সময় স্টক ঋণাত্মক হওয়ার ঝুঁকি থাকলে পরিবর্তন
   আটকে সতর্কবার্তা দেখানো হয়।
4. তারিখভিত্তিক ও মাসভিত্তিক লাভ-ক্ষতি রিপোর্টে পণ্য বিক্রয়,
   বিক্রিত পণ্যের ক্রয়মূল্য, পণ্যভিত্তিক লাভ, সার্ভিস আয়,
   অন্যান্য আয়, খরচ এবং নিট লাভ/ক্ষতি। বিদ্যমান রিপোর্ট প্রিন্ট
   ব্যবস্থার মাধ্যমে PDF-এও সংরক্ষণ করা যাবে।
5. নতুন বিক্রয় ও ইনভয়েস লাইনে বিক্রয়ের সময়কার ক্রয়মূল্যের Snapshot
   সংরক্ষণ করা হয়, যাতে পরবর্তী ক্রয়ে আগের বিক্রয়ের লাভ না বদলায়।
6. পুরোনো বিক্রয়ের ক্ষেত্রে ক্রয় ইতিহাস দিয়ে সম্পূর্ণ FIFO cost
   পুনর্গঠন করা সম্ভব হলে Snapshot ব্যাকফিল হয়। যথেষ্ট ঐতিহাসিক
   ক্রয় তথ্য না থাকলে নিশ্চিত ক্রয়মূল্য হিসেবে অনুমান সংরক্ষণ করা হয় না।

ডেটা সুরক্ষা:
- মূল data.json-এর একটি কপি BACKUP ফোল্ডারে রাখা হয়েছে।
- আপডেট করা প্যাকেজে মূল data.json-এর ব্যবসায়িক রেকর্ড অপরিবর্তিত।
- প্রথমবার চালানোর সময় কেবল নির্ভরযোগ্যভাবে পুনর্গঠনযোগ্য পুরোনো
  বিক্রয়/ইনভয়েস লাইনে cost snapshot যোগ হতে পারে।
- ক্রয় এন্ট্রি মুছতে/এডিট করতে গেলে বর্তমান স্টক থেকে পরিমাণ বাদ
  দেওয়া সম্ভব না হলে অপারেশন বন্ধ থাকবে; বিক্রয়/স্টক সমন্বয় করুন।

চালু করার নিয়ম আগের মতোই:
START_STUDIO_CK.bat ফাইলে ডাবল ক্লিক করুন।

STUDIO CK UPDATE NOTES (2026-12-25)
---------------------------------
- Added separate Service Sales entry area. These records are stored in serviceSales and included in Service Income, not Product Sales or product stock movement.
- Product sales form now blocks service names already registered in the service list and directs the operator to the separate Service Sales area.
- Added service BOM/recipe setup: service name, stock material, per-service quantity and unit. The screen shows estimated material usage from recorded service quantities.
- Added end-of-day Internal Consumption / Stock Adjustment. It reduces the selected stock item and records the material cost as an expense in the ledger, not as a sale.
- P&L includes the separate Service Income and the internal-consumption expense.
- For paper bought by ream, keep stock in sheets: enter 500 sheets for each 1 ream purchased. This build documents the conversion but does not automatically convert purchase quantities entered as reams.
- BOM estimates are advisory only. They do not automatically deduct stock; use the end-of-day Internal Consumption control to deduct the actual total used.
- Existing data.json and backup contents are preserved in this update package. New data collections are created only when used.


============================================================
STUDIO CK — LOCAL-FIRST + FIREBASE CLOUD SYNC (UPDATE)
============================================================

WHAT CHANGED
- Data is restored from this device's LocalStorage immediately on startup.
- Every normal save writes to LocalStorage first; the app does not wait for internet.
- Optional legacy Python local-server backup is retained.
- Firebase Authentication + Cloud Firestore sync can be enabled from the
  "ক্লাউড সিঙ্ক" button in the top header.
- Responsive CSS improvements added for narrow/mobile screens.\n- A service worker caches the app shell and core CDN resources after the first online visit.
- Existing JSON Backup/Restore functions remain in place.

FIREBASE SETUP (FREE SPARK PLAN)
1. Visit https://console.firebase.google.com/ and create a Firebase project.
2. In Project settings > General > Your apps, add a Web app and copy:
   apiKey, authDomain, projectId, appId.
3. Build > Authentication > Get started > Sign-in method:
   enable "Email/Password".
4. Build > Firestore Database > Create database. Choose production mode.
5. Firestore Rules: paste the rules below and Publish.

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/studio_ck/{document=**} {
      allow read, write: if request.auth != null
                         && request.auth.uid == userId;
    }
  }
}

6. Open STUDIO CK while online. Press "ক্লাউড সিঙ্ক", enter the four
   Firebase config values, press "কনফিগ সেভ".
7. Enter email and password; choose "নতুন অ্যাকাউন্ট" on the first device.
   On every other device use the same email/password and "লগইন ও সিঙ্ক".
8. Firebase Web API key is a project identifier, not a database password.
   Do not weaken Firestore rules to allow public reads/writes.

IMPORTANT LIMITATIONS / DATA SAFETY
- LocalStorage is per browser + per device. Clearing browser data can remove
  that device's local copy; export JSON backups regularly.
- Cloud sync currently merges records in arrays by id/key and uses updatedAt
  for tie-breaking. Existing records without updatedAt fall back to the
  merge's current ordering. It is not a full operational transform system.
- Deletions are not represented as tombstones in the existing app's data
  model; therefore an old offline device can reintroduce a previously deleted
  record during a later merge. For strict multi-device deletion/conflict
  guarantees, the data model needs per-record tombstones and stable IDs.
- Some data groups are plain objects/scalars and use document-level updatedAt.
- GitHub Pages is static hosting. The existing /api/data Python endpoint only
  works when served by the included local server; on GitHub Pages it is absent.
  Firebase cloud sync is the cross-device path.
- Firebase SDK loads from Google's CDN, so the first-ever page load needs
  internet. After cached resources are available, app's local data operations
  continue offline; this update does not yet add a full service-worker PWA
  shell for guaranteed first-load offline use.

JSON backup and restore are unchanged. Before enabling sync across devices,
make a fresh JSON backup on the primary device.
