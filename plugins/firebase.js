import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';


// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyBeNXdEFIi4KXI68W9H4K5i77i7lIiy2r4",
    authDomain: "dosyu-666666.firebaseapp.com",
    projectId: "dosyu-666666",
    storageBucket: "dosyu-666666.appspot.com",
    messagingSenderId: "548006911406",
    appId: "1:548006911406:web:f2de51d5a7b0f834ba3c3f",
    measurementId: "G-X6VP9XJCEV"
  };

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

export default {
    auth: firebase.auth(),
    login() {
      const provider = new firebase.auth.GoogleAuthProvider();
      firebase.auth().signInWithPopup(provider)
      .then(function(result) {

      })
      .catch(function(error){
        const errorCode = error.code;
        const errorMessage = error.message;
        const email = error.email;
        const credential = error.credential;
        console.log(errorCode, errorMessage, email, credential);
      })
    },
    logout() {
      firebase.auth().signOut()
      .then(function() {})
      .catch(function(error) {
        console.log(error)});
    }
}
