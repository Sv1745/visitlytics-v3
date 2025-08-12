import { create } from 'zustand';
import type { Company, Customer, Visit, Requirement } from '@/lib/types';

export type ModalType = 
  | 'createCompany' 
  | 'editCompany' 
  | 'createCustomer' 
  | 'editCustomer'
  | 'createVisit'
  | 'editVisit'
  | 'viewVisit'
  | 'createRequirement'
  | 'editRequirement'
  | 'manageEquipment';

interface ModalData {
  company?: Company;
  customer?: Customer;
  visit?: Visit;
  requirement?: Requirement;
}

interface ModalStore {
  type: ModalType | null;
  data: ModalData;
  open: boolean;
  onOpen: (type: ModalType, data?: ModalData) => void;
  onClose: () => void;
}

export const useDialogStore = create<ModalStore>((set) => ({
  type: null,
  data: {},
  open: false,
  onOpen: (type, data = {}) => set({ open: true, type, data }),
  onClose: () => set({ open: false, type: null, data: {} }),
}));
