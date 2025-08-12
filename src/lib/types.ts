export interface Company {
  id: string;
  userId: string;
  name: string;
  type: string;
  industry: string;
  city: string;
  country: string;
  logoUrl?: string;
  address: string;
  phone: string;
}

export interface Customer {
  id:string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  companyId: string;
  position: string;
}

export interface Visit {
  id: string;
  userId: string;
  customerId: string;
  companyId: string;
  visitDate: string;
  nextFollowUp?: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  action: 'Meeting' | 'Call' | 'Email' | 'Follow-up' | 'Demo' | 'Site Visit' | 'Training' | 'Support';
  summary: string;
  nextActionType?: string;
  notes?: string;
}

export interface Requirement {
  id: string;
  userId: string;
  visitId: string;
  customerId: string;
  equipmentType: string;
  description: string;
  requiredPeriod: string;
  recordedDate: string;
  status: 'Pending' | 'Ordered' | 'Delivered' | 'Cancelled';
  notes?: string;
}
