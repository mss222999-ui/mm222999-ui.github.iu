// Firebase Configuration — Studio CK
const firebaseConfig = {
  apiKey: "AIzaSyCJl_mxeinhttL8pSKelS0HhEzVHTmTTQ4",
  authDomain: "studio-ck.firebaseapp.com",
  projectId: "studio-ck",
  storageBucket: "studio-ck.firebasestorage.app",
  messagingSenderId: "501174286292",
  appId: "1:501174286292:web:cd375401352a3737420841",
  measurementId: "G-D1EM8DVPD6"
};

// Initialize Firebase (compat SDK)
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
const storage = firebase.storage ? firebase.storage() : null;