const fs = require('fs');
let content = fs.readFileSync('lib/store.ts', 'utf8');
content = content.replace(
  "import { User, GoogleAuthProvider, signInWithPopup, linkWithPopup } from 'firebase/auth';",
  "import { User, GoogleAuthProvider, signInWithPopup, linkWithPopup, signInWithCredential } from 'firebase/auth';"
);

const loginBlock = `
  login: async () => {
    try {
      const currentUser = auth.currentUser;
      let result;
      if (currentUser && currentUser.isAnonymous) {
        try {
          result = await linkWithPopup(currentUser, googleProvider);
        } catch (error: any) {
          if (error.code === 'auth/credential-already-in-use') {
            const credential = GoogleAuthProvider.credentialFromError(error);
            if (credential) {
              result = await signInWithCredential(auth, credential);
            } else {
              result = await signInWithPopup(auth, googleProvider);
            }
          } else {
            throw error;
          }
        }
      } else {
        result = await signInWithPopup(auth, googleProvider);
      }
      const credential = GoogleAuthProvider.credentialFromResult(result);
`;
content = content.replace(
`  login: async () => {
    try {
      const currentUser = auth.currentUser;
      let result;
      if (currentUser && currentUser.isAnonymous) {
        result = await linkWithPopup(currentUser, googleProvider);
      } else {
        result = await signInWithPopup(auth, googleProvider);
      }
      const credential = GoogleAuthProvider.credentialFromResult(result);`,
  loginBlock
);

fs.writeFileSync('lib/store.ts', content);
console.log('Done');
