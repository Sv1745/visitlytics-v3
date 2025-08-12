import { getFirestore } from 'firebase-admin/firestore';
import type { Requirement } from '@/lib/types';
import { getFirebaseAdminApp } from '@/lib/firebase-admin';

const db = getFirestore(getFirebaseAdminApp());
const requirementCollection = 'requirements';

export async function addRequirement(requirementData: Omit<Requirement, 'id' | 'userId'>, userId: string) {
    try {
        const docRef = await db.collection(requirementCollection).add({ ...requirementData, userId });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getRequirements(userId: string) {
    try {
        const snapshot = await db.collection(requirementCollection).where('userId', '==', userId).get();
        const requirements: Requirement[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Requirement));
        return { success: true, data: requirements };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function updateRequirement(id: string, userId: string, requirementData: Partial<Requirement>) {
    try {
        const requirementRef = db.collection(requirementCollection).doc(id);
        const doc = await requirementRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { success: false, error: 'Permission denied or requirement not found.' };
        }
        await requirementRef.update(requirementData);
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function deleteRequirement(id: string, userId: string) {
    try {
        const requirementRef = db.collection(requirementCollection).doc(id);
        const doc = await requirementRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { success: false, error: 'Permission denied or requirement not found.' };
        }
        await requirementRef.delete();
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getRequirementsByVisitId(visitId: string, userId: string) {
    try {
        const snapshot = await db.collection(requirementCollection)
            .where("visitId", "==", visitId)
            .where("userId", "==", userId)
            .get();
        const requirements: Requirement[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Requirement));
        return { success: true, data: requirements };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
