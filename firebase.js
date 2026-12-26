import * as appSdk from './vendor/firebase-app.js';
import * as authSdk from './vendor/firebase-auth.js';
import * as sdk from './vendor/firebase-firestore.js';
import {firebaseConfig,OWNER_UID} from './config.js?v=19f27de';
import {arrancarFirebase} from './firebase-arranque.mjs';
await arrancarFirebase({firebaseConfig,ownerUid:OWNER_UID,appSdk,authSdk,sdk});
