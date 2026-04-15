import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged as firebaseOnAuthStateChanged } from 'firebase/auth';
import { 
  getFirestore, 
  collection as firebaseCollection, 
  doc as firebaseDoc, 
  getDoc as firebaseGetDoc, 
  setDoc as firebaseSetDoc, 
  addDoc as firebaseAddDoc, 
  updateDoc as firebaseUpdateDoc,
  onSnapshot as firebaseOnSnapshot, 
  query as firebaseQuery, 
  orderBy as firebaseOrderBy, 
  increment as firebaseIncrement,
  serverTimestamp as firebaseServerTimestamp, 
  Timestamp 
} from 'firebase/firestore';

// Use environment variables for Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSy...", 
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "fitnova-app.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "fitnova-app",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "fitnova-app.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:123456789:web:abcdef"
};

// Check if we have a valid-looking API key
const isFirebaseConfigured = !!(
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey.length > 10 && 
  !firebaseConfig.apiKey.includes("AIzaSy...") &&
  !firebaseConfig.apiKey.startsWith("TODO")
);

// Initialize Firebase only if configured, otherwise we'll use a mock layer
let app;
let auth: any;
let db: any;

// --- MOCK STATE MANAGEMENT ---
const getLocalStorage = (key: string, defaultValue: any) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

const setLocalStorage = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error("Error saving to localStorage", e);
  }
};

let mockPosts = getLocalStorage('fitnova_mock_posts', [
  { 
    id: '1', 
    authorUid: 'mock-1', 
    authorName: 'Juan Pérez', 
    authorPhoto: 'https://picsum.photos/seed/juan/100/100',
    content: '¡Entrenamiento de pierna completado! 🏋️‍♂️', 
    likes: 12, 
    createdAt: { toDate: () => new Date() } 
  },
  { 
    id: '2', 
    authorUid: 'mock-2', 
    authorName: 'María García', 
    authorPhoto: 'https://picsum.photos/seed/maria/100/100',
    content: 'Nueva marca personal en 5km: 22:15 🏃‍♀️', 
    likes: 45, 
    createdAt: { toDate: () => new Date(Date.now() - 3600000) } 
  }
]);

let mockUsers: Record<string, any> = getLocalStorage('fitnova_mock_users', {
  'mock-user-123': {
    displayName: 'Atleta de Prueba',
    photoURL: 'https://picsum.photos/seed/fitnova/200/200',
    bannerURL: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=2000',
    bio: 'Atleta apasionado por el fitness y la vida saludable.',
    location: 'Madrid, ES',
    level: 12,
    stats: { weight: 75, height: 180, bodyFat: 15 }
  }
});

let mockChatMessages: Record<string, any[]> = getLocalStorage('fitnova_mock_chat', {});

const postListeners: Set<(data: any) => void> = new Set();
const userListeners: Map<string, Set<(data: any) => void>> = new Map();
const chatListeners: Map<string, Set<(data: any) => void>> = new Map();

const notifyPostListeners = () => {
  setLocalStorage('fitnova_mock_posts', mockPosts);
  const snapshot = {
    docs: mockPosts.map((post: any) => ({
      id: post.id,
      data: () => post
    }))
  };
  postListeners.forEach(listener => listener(snapshot));
};

const notifyUserListeners = (userId: string) => {
  setLocalStorage('fitnova_mock_users', mockUsers);
  const listeners = userListeners.get(userId);
  if (listeners) {
    const userData = mockUsers[userId];
    const snapshot = {
      exists: () => !!userData,
      data: () => userData || {
        displayName: auth.currentUser?.displayName,
        photoURL: auth.currentUser?.photoURL,
        level: 1,
        stats: { weight: 0, height: 0, bodyFat: 0 }
      }
    };
    listeners.forEach(listener => listener(snapshot));
  }
};

const notifyChatListeners = (chatId: string) => {
  setLocalStorage('fitnova_mock_chat', mockChatMessages);
  const listeners = chatListeners.get(chatId);
  if (listeners) {
    const messages = mockChatMessages[chatId] || [];
    const snapshot = {
      docs: messages.map((msg: any) => ({
        id: msg.id,
        data: () => msg
      }))
    };
    listeners.forEach(listener => listener(snapshot));
  }
};

// --- MOCK FIREBASE LAYER ---
if (isFirebaseConfigured) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  console.warn("Firebase not configured. Using mock layer for demonstration.");
  
  let mockAuthCallback: ((user: any) => void) | null = null;
  let currentMockUser: any = getLocalStorage('fitnova_mock_current_user', null);

  const mockUser = {
    uid: 'mock-user-123',
    displayName: 'Atleta de Prueba',
    email: 'test@fitnova.com',
    photoURL: 'https://picsum.photos/seed/fitnova/200/200',
    emailVerified: true,
    isAnonymous: false,
    providerData: []
  };

  auth = {
    get currentUser() {
      if (currentMockUser && mockUsers[currentMockUser.uid]) {
        return { ...currentMockUser, ...mockUsers[currentMockUser.uid] };
      }
      return currentMockUser;
    },
    onAuthStateChanged: (callback: any) => {
      mockAuthCallback = callback;
      setTimeout(() => callback(auth.currentUser), 100);
      return () => { mockAuthCallback = null; };
    },
    signOut: async () => {
      currentMockUser = null;
      localStorage.removeItem('fitnova_mock_current_user');
      if (mockAuthCallback) mockAuthCallback(null);
      window.location.reload();
    },
    _mockSignIn: () => {
      currentMockUser = mockUser;
      setLocalStorage('fitnova_mock_current_user', mockUser);
      if (mockAuthCallback) mockAuthCallback(auth.currentUser);
      return Promise.resolve({ user: auth.currentUser });
    }
  };

  db = { mock: true };
}

// Transparent exports
export const collection = (dbInstance: any, path: string) => {
  if (dbInstance?.mock) return { path };
  return firebaseCollection(dbInstance, path);
};

export const doc = (dbInstance: any, path: string, ...pathSegments: string[]) => {
  if (dbInstance?.mock) return { path: [path, ...pathSegments].join('/') };
  return firebaseDoc(dbInstance, path, ...pathSegments);
};

export const query = (collectionRef: any, ...queryConstraints: any[]) => {
  if (collectionRef?.path) return collectionRef;
  return firebaseQuery(collectionRef, ...queryConstraints);
};

export const onSnapshot = (ref: any, callback: any, errorCallback?: any) => {
  if (ref?.path) {
    // Mock implementation
    if (ref.path === 'posts') {
      postListeners.add(callback);
      // Initial notification
      setTimeout(() => {
        callback({
          docs: mockPosts.map(post => ({
            id: post.id,
            data: () => post
          }))
        });
      }, 0);
      return () => postListeners.delete(callback);
    } else if (ref.path.includes('users/')) {
      const userId = ref.path.split('/').pop() || '';
      if (!userListeners.has(userId)) {
        userListeners.set(userId, new Set());
      }
      const listeners = userListeners.get(userId)!;
      listeners.add(callback);
      
      // Initial notification
      setTimeout(() => {
        const userData = mockUsers[userId];
        callback({
          exists: () => !!userData,
          data: () => userData || {
            displayName: auth.currentUser?.displayName,
            photoURL: auth.currentUser?.photoURL,
            level: 1,
            stats: { weight: 0, height: 0, bodyFat: 0 }
          }
        });
      }, 0);
      
      return () => {
        const currentListeners = userListeners.get(userId);
        if (currentListeners) {
          currentListeners.delete(callback);
        }
      };
    } else if (ref.path.includes('/messages')) {
      const chatId = ref.path;
      if (!chatListeners.has(chatId)) {
        chatListeners.set(chatId, new Set());
      }
      const listeners = chatListeners.get(chatId)!;
      listeners.add(callback);
      
      // Initial notification
      setTimeout(() => {
        const messages = mockChatMessages[chatId] || [];
        callback({
          docs: messages.map((msg: any) => ({
            id: msg.id,
            data: () => msg
          }))
        });
      }, 0);
      
      return () => {
        const currentListeners = chatListeners.get(chatId);
        if (currentListeners) {
          currentListeners.delete(callback);
        }
      };
    }
    return () => {};
  }
  return firebaseOnSnapshot(ref, callback, errorCallback);
};

export const addDoc = async (collectionRef: any, data: any) => {
  if (collectionRef?.path) {
    if (collectionRef.path === 'posts') {
      const newPost = {
        id: 'mock-id-' + Date.now(),
        ...data,
        createdAt: { toDate: () => new Date() }
      };
      mockPosts.unshift(newPost);
      notifyPostListeners();
      return { id: newPost.id };
    } else if (collectionRef.path.includes('/messages')) {
      const chatId = collectionRef.path;
      const newMessage = {
        id: 'msg-' + Date.now(),
        ...data,
        timestamp: data.timestamp || { toDate: () => new Date() }
      };
      if (!mockChatMessages[chatId]) {
        mockChatMessages[chatId] = [];
      }
      mockChatMessages[chatId].push(newMessage);
      notifyChatListeners(chatId);
      return { id: newMessage.id };
    }
    console.log("Mock addDoc:", data);
    return { id: 'mock-id-' + Date.now() };
  }
  return firebaseAddDoc(collectionRef, data);
};

export const getDoc = async (docRef: any) => {
  if (docRef?.path) {
    if (docRef.path.includes('users/')) {
      const userId = docRef.path.split('/').pop() || '';
      const userData = mockUsers[userId];
      return {
        exists: () => !!userData,
        data: () => userData || null
      };
    }
    return {
      exists: () => false,
      data: () => null
    };
  }
  return firebaseGetDoc(docRef);
};

export const setDoc = async (docRef: any, data: any) => {
  if (docRef?.path) {
    if (docRef.path.startsWith('users/')) {
      const id = docRef.path.split('/')[1];
      mockUsers[id] = { ...data };
      notifyUserListeners(id);
    }
    console.log("Mock setDoc:", data);
    return;
  }
  return firebaseSetDoc(docRef, data);
};

export const updateDoc = async (docRef: any, data: any) => {
  if (docRef?.path) {
    if (docRef.path.startsWith('posts/')) {
      const id = docRef.path.split('/')[1];
      const post = mockPosts.find(p => p.id === id);
      if (post) {
        Object.keys(data).forEach(key => {
          if (data[key] && typeof data[key] === 'object' && data[key]._methodName === 'increment') {
            // Simple mock increment
            (post as any)[key] = ((post as any)[key] || 0) + 1;
          } else {
            (post as any)[key] = data[key];
          }
        });
        notifyPostListeners();
      }
    } else if (docRef.path.startsWith('users/')) {
      const id = docRef.path.split('/')[1];
      if (!mockUsers[id]) {
        mockUsers[id] = {
          displayName: auth.currentUser?.displayName,
          photoURL: auth.currentUser?.photoURL,
          level: 1,
          stats: { weight: 0, height: 0, bodyFat: 0 }
        };
      }
      mockUsers[id] = { ...mockUsers[id], ...data };
      notifyUserListeners(id);
    }
    console.log("Mock updateDoc:", data);
    return;
  }
  return firebaseUpdateDoc(docRef, data);
};

export const increment = (value: number) => {
  if (isFirebaseConfigured) return firebaseIncrement(value);
  return { _methodName: 'increment', value };
};

export const serverTimestamp = () => {
  if (isFirebaseConfigured) return firebaseServerTimestamp();
  return { 
    _methodName: 'serverTimestamp', 
    toDate: () => new Date(),
    seconds: Math.floor(Date.now() / 1000),
    nanoseconds: 0
  };
};

export const onAuthStateChanged = (authInstance: any, callback: any) => {
  if (isFirebaseConfigured) {
    return firebaseOnAuthStateChanged(authInstance, callback);
  } else {
    return authInstance.onAuthStateChanged(callback);
  }
};

export const orderBy = firebaseOrderBy;
export { auth, db, Timestamp };
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => {
  if (isFirebaseConfigured) {
    return signInWithPopup(auth, googleProvider);
  } else {
    console.log("Mock sign in triggered");
    return auth._mockSignIn();
  }
};

// --- Error Handling ---

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  if (!isFirebaseConfigured) {
    console.log(`Mock ${operationType} on ${path}`);
    return;
  }
  
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    }
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
