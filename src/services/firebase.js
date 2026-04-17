import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey:            'AIzaSyDRfwy6K7PedxCWGYqwxnPTtzG37RN_NUQ',
  authDomain:        'huevos-pwa.firebaseapp.com',
  projectId:         'huevos-pwa',
  storageBucket:     'huevos-pwa.firebasestorage.app',
  messagingSenderId: '707515015470',
  appId:             '1:707515015470:web:128df5b48036680f749abf',
  measurementId:     'G-RRDG7J1EGR',
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
