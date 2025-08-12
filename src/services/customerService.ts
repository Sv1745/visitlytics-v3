import { getFirestore } from 'firebase-admin/firestore';
import type { Customer } from '@/lib/types';
import { getFirebaseAdminApp } from '@/lib/firebase-admin';

const db = getFirestore(getFirebaseAdminApp());
const customerCollection = 'customers';

export async function addCustomer(customerData: Omit<Customer, 'id' | 'userId'>, userId: string) {
    try {
        const docRef = await db.collection(customerCollection).add({ ...customerData, userId });
        return { success: true, id: docRef.id };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getCustomers(userId: string) {
    try {
        const snapshot = await db.collection(customerCollection).where('userId', '==', userId).get();
        const customers: Customer[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
        return { success: true, data: customers };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function getCustomersByCompany(companyId: string, userId: string) {
    try {
        const snapshot = await db.collection(customerCollection)
            .where("companyId", "==", companyId)
            .where("userId", "==", userId)
            .get();
        const customers: Customer[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
        return { success: true, data: customers };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}


export async function updateCustomer(id: string, userId: string, customerData: Partial<Customer>) {
    try {
        const customerRef = db.collection(customerCollection).doc(id);
        const doc = await customerRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { success: false, error: 'Permission denied or customer not found.' };
        }
        await customerRef.update(customerData);
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function deleteCustomer(id: string, userId: string) {
    try {
        const customerRef = db.collection(customerCollection).doc(id);
        const doc = await customerRef.get();
        if (!doc.exists || doc.data()?.userId !== userId) {
            return { success: false, error: 'Permission denied or customer not found.' };
        }
        await customerRef.delete();
        return { success: true };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}
