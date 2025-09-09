// DO NOT EDIT, THIS FILE IS GENERATED
import { initializeApp, getApp, getApps } from "firebase/app";

const firebaseConfig = {"projectId":"fir-studio-demos","appId":"1:343152702334:web:e0c242c75536e4b95b7782","storageBucket":"fir-studio-demos.appspot.com","apiKey":"mock-api-key","authDomain":"fir-studio-demos.firebaseapp.com","messagingSenderId":"343152702334"};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

export const firebaseApp = app;
