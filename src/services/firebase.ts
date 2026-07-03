import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB684NZbGRYs6gcu9DACudImhBpMydNsRw",
  authDomain: "projeto-tarefas-3674b.firebaseapp.com",
  projectId: "projeto-tarefas-3674b",
  storageBucket: "projeto-tarefas-3674b.firebasestorage.app",
  messagingSenderId: "323268828662",
  appId: "1:323268828662:web:80d74dcd5e64701c943bd7",
};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

export { db };
