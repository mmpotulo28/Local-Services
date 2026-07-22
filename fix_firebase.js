const fs = require('fs');
let content = fs.readFileSync('lib/firebase.ts', 'utf8');

content = content.replace(
  'import { getFirestore, doc, setDoc, getDoc, collection, query, where, onSnapshot, updateDoc, addDoc, serverTimestamp, orderBy } from "firebase/firestore";',
  'import { getFirestore, initializeFirestore, doc, setDoc, getDoc, collection, query, where, onSnapshot, updateDoc, addDoc, serverTimestamp, orderBy } from "firebase/firestore";'
);

content = content.replace(
  'const db = getFirestore(app);',
  'const db = initializeFirestore(app, { experimentalAutoDetectLongPolling: true });'
);

fs.writeFileSync('lib/firebase.ts', content);
console.log('Done');
