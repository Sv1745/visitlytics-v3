'use server';

import { suggestNextActions as suggestNextActionsFlow, type SuggestNextActionsInput } from '@/ai/flows/suggest-next-actions';
import { addCompany, getCompanies, updateCompany, deleteCompany } from '@/services/companyService';
import { addCustomer, getCustomers, updateCustomer, deleteCustomer } from '@/services/customerService';
import { addVisit, getVisits, updateVisit, deleteVisit } from '@/services/visitService';
import { addRequirement, getRequirements, updateRequirement, deleteRequirement, getRequirementsByVisitId } from '@/services/requirementService';
import type { Company, Customer, Visit, Requirement } from '@/lib/types';
import { revalidatePath } from 'next/cache';
import { auth } from 'firebase-admin';
import { cookies } from 'next/headers';
import { getFirebaseAdminApp } from '@/lib/firebase-admin';


async function getDecodedToken() {
    const sessionCookie = cookies().get('__session')?.value;
    if (!sessionCookie) return null;
    try {
        const decodedToken = await auth(getFirebaseAdminApp()).verifySessionCookie(sessionCookie, true);
        return decodedToken;
    } catch (e) {
        console.error("Error verifying session cookie", e);
        return null;
    }
}


export async function getAiSuggestions(input: SuggestNextActionsInput) {
  try {
    const result = await suggestNextActionsFlow(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error getting AI suggestions:', error);
    return { success: false, error: 'Failed to get AI suggestions.' };
  }
}

// Company Actions
export async function createCompany(company: Omit<Company, 'id' | 'logoUrl'>, logoFile?: { name: string; type: string; data: string }) {
  const decodedToken = await getDecodedToken();
  if (!decodedToken) return { success: false, error: "Unauthorized" };
  const result = await addCompany(company, decodedToken.uid, logoFile);
  if (result.success) {
    revalidatePath('/dashboard/companies');
  }
  return result;
}

export async function fetchCompanies() {
  const decodedToken = await getDecodedToken();
  if (!decodedToken) return { success: false, error: "Unauthorized" };
  return await getCompanies(decodedToken.uid);
}

export async function editCompany(id: string, company: Partial<Company>, logoFile?: { name: string; type: string; data: string }) {
  const decodedToken = await getDecodedToken();
  if (!decodedToken) return { success: false, error: "Unauthorized" };
  const result = await updateCompany(id, decodedToken.uid, company, logoFile);
   if (result.success) {
    revalidatePath('/dashboard/companies');
  }
  return result;
}

export async function removeCompany(id: string) {
  const decodedToken = await getDecodedToken();
  if (!decodedToken) return { success: false, error: "Unauthorized" };
  const result = await deleteCompany(id, decodedToken.uid);
   if (result.success) {
    revalidatePath('/dashboard/companies');
  }
  return result;
}

// Customer Actions
export async function createCustomer(customer: Omit<Customer, 'id'>) {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    const result = await addCustomer(customer, decodedToken.uid);
    if (result.success) {
        revalidatePath('/dashboard/customers');
    }
    return result;
}

export async function fetchCustomers() {
  const decodedToken = await getDecodedToken();
  if (!decodedToken) return { success: false, error: "Unauthorized" };
  return await getCustomers(decodedToken.uid);
}

export async function editCustomer(id: string, customer: Partial<Customer>) {
  const decodedToken = await getDecodedToken();
  if (!decodedToken) return { success: false, error: "Unauthorized" };
  const result = await updateCustomer(id, decodedToken.uid, customer);
    if (result.success) {
    revalidatePath('/dashboard/customers');
  }
  return result;
}

export async function removeCustomer(id: string) {
  const decodedToken = await getDecodedToken();
  if (!decodedToken) return { success: false, error: "Unauthorized" };
  const result = await deleteCustomer(id, decodedToken.uid);
    if (result.success) {
    revalidatePath('/dashboard/customers');
  }
  return result;
}

// Visit Actions
export async function createVisit(visit: Omit<Visit, 'id'>) {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    const result = await addVisit(visit, decodedToken.uid);
    if (result.success) {
        revalidatePath('/dashboard/visits');
        revalidatePath('/dashboard/calendar');
        revalidatePath('/dashboard');
    }
    return result;
}

export async function fetchVisits() {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    return await getVisits(decodedToken.uid);
}

export async function editVisit(id: string, visit: Partial<Visit>) {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    const result = await updateVisit(id, decodedToken.uid, visit);
    if (result.success) {
        revalidatePath('/dashboard/visits');
        revalidatePath('/dashboard/calendar');
        revalidatePath('/dashboard');
    }
    return result;
}

export async function removeVisit(id: string) {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    const result = await deleteVisit(id, decodedToken.uid);
    if (result.success) {
        revalidatePath('/dashboard/visits');
        revalidatePath('/dashboard/calendar');
        revalidatePath('/dashboard');
    }
    return result;
}

// Requirement Actions
export async function createRequirement(requirement: Omit<Requirement, 'id'>) {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    const result = await addRequirement(requirement, decodedToken.uid);
    if (result.success) {
        revalidatePath('/dashboard/requirements');
        revalidatePath('/dashboard/calendar');
        revalidatePath('/dashboard');
    }
    return result;
}

export async function fetchRequirements() {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    return await getRequirements(decodedToken.uid);
}

export async function fetchRequirementsByVisit(visitId: string) {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    return await getRequirementsByVisitId(visitId, decodedToken.uid);
}

export async function editRequirement(id: string, requirement: Partial<Requirement>) {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    const result = await updateRequirement(id, decodedToken.uid, requirement);
    if (result.success) {
        revalidatePath('/dashboard/requirements');
        revalidatePath('/dashboard/calendar');
        revalidatePath('/dashboard');
    }
    return result;
}

export async function removeRequirement(id: string) {
    const decodedToken = await getDecodedToken();
    if (!decodedToken) return { success: false, error: "Unauthorized" };
    const result = await deleteRequirement(id, decodedToken.uid);
    if (result.success) {
        revalidatePath('/dashboard/requirements');
        revalidatePath('/dashboard/calendar');
        revalidatePath('/dashboard');
    }
    return result;
}
