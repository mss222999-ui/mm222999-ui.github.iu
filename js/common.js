const firebaseConfig = {
  apiKey: "AIzaSyCXnI-n44GQprFEXtIDFlR3m5ETVslXpuk",
  authDomain: "studio-ck-4fd3f.firebaseapp.com",
  projectId: "studio-ck-4fd3f",
  storageBucket: "studio-ck-4fd3f.firebasestorage.app",
  messagingSenderId: "280802941460",
  appId: "1:280802941460:web:371f19b12f94a8af656501",
  measurementId: "G-6RSHTP4C86"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
const storage = firebase.storage ? firebase.storage() : null;
