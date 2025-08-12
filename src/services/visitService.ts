import { getFirestore } from 'firebase-admin/firestore';
import type { Visit } from '@/lib/types';
import { getFirebaseAdminApp } from '@/lib/firebase-admin';

const db = getFirestore(getFirebaseAdminApp());
const visitCollection = 'visits';

export async function addVisit(visitData: Omit<Visit, 'id' | 'userId'>, userId: string) {
    try {
        const docRef = await db.collection(visitCollection).add({ ...visitData, userId });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getVisits(userId: string) {
    try {
        const snapshot = await db.collection(visitCollection).where('userId', '==', userId).get();
        const visits: Visit[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Visit));
        return { success: true, data: visits };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function updateVisit(id: string, userId: string, visitData: Partial<Visit>) {
    try {
        const visitRef = db.collection(visitCollection).doc(id);
        const doc = await visitRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { success: false, error: 'Permission denied or visit not found.' };
        }
        await visitRef.update(visitData);
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function deleteVisit(id: string, userId: string) {
    try {
        const visitRef = db.collection(visitCollection).doc(id);
        const doc = await visitRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { success: false, error: 'Permission denied or visit not found.' };
        }
        await visitRef.delete();
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
