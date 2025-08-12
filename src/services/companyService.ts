import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import type { Company } from '@/lib/types';
import { getFirebaseAdminApp } from '@/lib/firebase-admin';

const app = getFirebaseAdminApp();
const db = getFirestore(app);
const storage = getStorage(app);

const companyCollection = 'companies';

// Helper to upload logo and get URL
async function uploadLogo(file: { name: string, type: string, data: string }, userId: string): Promise<string> {
    const bucket = storage.bucket();
    const fileName = `${userId}/company-logos/${Date.now()}-${file.name}`;
    const fileRef = bucket.file(fileName);
    
    const buffer = Buffer.from(file.data.split(',')[1], 'base64');

    await fileRef.save(buffer, {
        metadata: { contentType: file.type },
    });
    
    await fileRef.makePublic();

    return fileRef.publicUrl();
}


export async function addCompany(companyData: Omit<Company, 'id' | 'logoUrl' | 'userId'>, userId: string, logoFile?: { name: string, type: string, data: string }) {
    try {
        let logoUrl = companyData.logoUrl || '';
        if (logoFile) {
            logoUrl = await uploadLogo(logoFile, userId);
        }
        const docRef = await db.collection(companyCollection).add({ ...companyData, logoUrl, userId });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        console.error("Error in addCompany:", error);
        return { success: false, error: error.message };
    }
}

export async function getCompanies(userId: string) {
    try {
        const snapshot = await db.collection(companyCollection).where('userId', '==', userId).get();
        const companies: Company[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Company));
        return { success: true, data: companies };
    } catch (error: any) {
         console.error("Error in getCompanies:", error);
        return { success: false, error: error.message };
    }
}

export async function updateCompany(id: string, userId: string, companyData: Partial<Company>, logoFile?: { name: string, type: string, data: string }) {
    try {
        const companyRef = db.collection(companyCollection).doc(id);
        const doc = await companyRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { success: false, error: 'Permission denied or company not found.' };
        }

        let dataToUpdate = { ...companyData };

        if (logoFile) {
            dataToUpdate.logoUrl = await uploadLogo(logoFile, userId);
        }
        
        await companyRef.update(dataToUpdate);
        return { success: true };
    } catch (error: any) {
        console.error("Error in updateCompany:", error);
        return { success: false, error: error.message };
    }
}

export async function deleteCompany(id: string, userId: string) {
    try {
        const companyRef = db.collection(companyCollection).doc(id);
        const companyDoc = await companyRef.get();

        if (!companyDoc.exists || companyDoc.data()?.userId !== userId) {
            return { success: false, error: 'Permission denied or company not found.' };
        }

        const companyData = companyDoc.data();
        if (companyData?.logoUrl) {
            try {
                const bucket = storage.bucket();
                // Extract file path from URL
                const filePath = decodeURIComponent(new URL(companyData.logoUrl).pathname.split('/').slice(3).join('/'));
                await bucket.file(filePath).delete();
            } catch (storageError: any) {
                console.error("Error deleting company logo:", storageError);
            }
        }
        
        const collectionsToDelete = ['customers', 'visits', 'requirements'];
        for (const coll of collectionsToDelete) {
            const snapshot = await db.collection(coll).where("companyId", "==", id).where("userId", "==", userId).get();
            const batch = db.batch();
            snapshot.docs.forEach(d => batch.delete(d.ref));
            await batch.commit();
        }

        await companyRef.delete();
        return { success: true };
    } catch (error: any) {
        console.error("Error in deleteCompany:", error);
        return { success: false, error: error.message };
    }
}
