import * as admin from 'firebase-admin';

// Initialize dotenv to load environment variables
import dotenv from 'dotenv';
dotenv.config();

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;

if (!serviceAccount) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_KEY environment variable');
}

// The service account key is base64 encoded. Decode it.
let decodedServiceAccount = Buffer.from(serviceAccount, 'base64').toString('utf-8');

// The private key in the JSON will have its newlines escaped. We need to replace them.
const serviceAccountJson = JSON.parse(decodedServiceAccount);
if (serviceAccountJson.private_key) {
    serviceAccountJson.private_key = serviceAccountJson.private_key.replace(/\\n/g, '\n');
}


const appName = 'firebase-admin-app';

export function getFirebaseAdminApp() {
    if (admin.apps.find(app => app?.name === appName)) {
        return admin.app(appName);
    }
    
    return admin.initializeApp({
        credential: admin.credential.cert(serviceAccountJson),
        storageBucket: "visitlytics-dvx6d.appspot.com"
    }, appName);
}
