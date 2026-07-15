// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAJDPkCxj9bL7V26CiorNVDtk2NEf6BRdA",
  authDomain: "git-javascript-ponavljanje.firebaseapp.com",
  projectId: "git-javascript-ponavljanje",
  storageBucket: "git-javascript-ponavljanje.firebasestorage.app",
  messagingSenderId: "1083013614298",
  appId: "1:1083013614298:web:ade2c7b620915c7aa373e3",
  measurementId: "G-P939D1KQTV"
};

//Pokretanje Firebase aplikacije
firebase.initializeApp(firebaseConfig);
//Kreiranje firestore baze
const db = firebase.firestore();