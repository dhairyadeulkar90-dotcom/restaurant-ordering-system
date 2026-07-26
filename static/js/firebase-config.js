// Firebase 10 Modular SDK Initialization & Helpers
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    updateProfile 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    getDoc, 
    doc, 
    updateDoc, 
    onSnapshot, 
    query, 
    orderBy, 
    serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCmaiV9iXnMsofDE3YDjHIoYtLCcQIwGjw",
  authDomain: "restaurant-oedering-system.firebaseapp.com",
  projectId: "restaurant-oedering-system",
  storageBucket: "restaurant-oedering-system.firebasestorage.app",
  messagingSenderId: "185733968833",
  appId: "1:185733968833:web:98a57566c8684205677540",
  measurementId: "G-XV6M3XJELT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Authentication API
export async function signUpUser(name, email, password) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (name) {
        await updateProfile(userCredential.user, { displayName: name });
    }
    return userCredential.user;
}

export async function signInUser(email, password) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
}

export async function logoutUser() {
    await signOut(auth);
}

export function subscribeAuth(callback) {
    return onAuthStateChanged(auth, callback);
}

export function getCurrentUser() {
    return auth.currentUser;
}

// Firestore Orders API
export async function saveOrderToFirestore(orderData) {
    const ordersCol = collection(db, "orders");
    const docRef = await addDoc(ordersCol, {
        ...orderData,
        createdAt: serverTimestamp(),
        status: orderData.status || "Pending"
    });
    return docRef.id;
}

export function listenToOrder(orderId, callback) {
    const docRef = doc(db, "orders", orderId);
    return onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
            callback({ id: docSnap.id, ...docSnap.data() });
        } else {
            callback(null);
        }
    });
}

export function listenToAllOrders(callback) {
    const ordersCol = collection(db, "orders");
    const q = query(ordersCol, orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
        const orders = [];
        snapshot.forEach((doc) => {
            orders.push({ id: doc.id, ...doc.data() });
        });
        callback(orders);
    }, (error) => {
        console.error("Error listening to orders:", error);
    });
}

export async function updateOrderStatusInFirestore(orderId, newStatus) {
    const docRef = doc(db, "orders", orderId);
    await updateDoc(docRef, {
        status: newStatus
    });
}

export { auth, db };
