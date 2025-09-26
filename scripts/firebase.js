// Firebase Web v9+ (modular) via CDN
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

// TODO: Reemplaza estos valores con tu configuración real de Firebase
// Obtén las credenciales en: Firebase Console → Proyecto → Configuración → Tus apps (Web)
const firebaseConfig = {
    apiKey: "TU_API_KEY",
    authDomain: "TU_AUTH_DOMAIN",
    projectId: "TU_PROJECT_ID",
    storageBucket: "TU_STORAGE_BUCKET",
    messagingSenderId: "TU_MESSAGING_SENDER_ID",
    appId: "TU_APP_ID",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export async function saveRSVP(rsvpData) {
    const collectionRef = collection(db, 'rsvps');
    const docRef = await addDoc(collectionRef, {
        ...rsvpData,
        createdAt: serverTimestamp(),
    });
    return docRef.id;
}

export { db };


