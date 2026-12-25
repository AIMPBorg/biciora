export type Locale = 'es' | 'pt' | 'en';

export type CurrencyCode =
  | 'COP'
  | 'CLP'
  | 'MXN'
  | 'ARS'
  | 'PEN'
  | 'BRL'
  | 'UYU'
  | 'USD'
  | 'EUR';

export type JobType =
  | 'bicycle'
  | 'bike_sale'
  | 'ebike_motor'
  | 'shock'
  | 'fork'
  | 'wheel';

export type WorkOrderStatus =
  | 'created'
  | 'in_progress'
  | 'waiting_parts'
  | 'ready'
  | 'delivered'
  | 'cancelled';

export type ServiceCategoryId =
  | 'combo'
  | 'headset'
  | 'brakes'
  | 'fork'
  | 'maintenance'
  | 'ebike_motor'
  | 'specific_points'
  | 'wheels'
  | 'shock'
  | 'dropper_post'
  | 'drivetrain';

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  notes?: string;
}

export interface SuspensionSetup {
  serialNumber: string;
  brand: string;
  model: string;
  psi: string;
  lsc: string;
  hsc: string;
  lsr: string;
  hsr: string;
}

export interface MotorSetup {
  serialNumber: string;
  brand: string;
  model: string;
  firmwareVersion?: string;
}

export interface WorkOrderTask {
  id: string;
  catalogId?: string;
  category: ServiceCategoryId;
  name: string;
  price: number;
  completed: boolean;
  mechanic?: string;
  isCustom?: boolean;
}

export interface WorkOrderPart {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export interface Workshop {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  country: string;
  city: string;
  address: string;
  phone: string;
  whatsapp: string;
  currency: CurrencyCode;
  locale: Locale;
  hourlyRate: number;
  aimpbCertified: boolean;
  aimpbCertCode: string;
  isPublic: boolean;
  checklistTemplates: string[];
  nextOrderNumber: number;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  ownerId: string;
  workshopId: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Bike {
  id: string;
  ownerId: string;
  workshopId: string;
  customerId: string;
  customerName: string;
  type: JobType;
  brand: string;
  model: string;
  serialNumber: string;
  year: string;
  color: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceCatalogItem {
  id: string;
  ownerId: string;
  workshopId: string;
  category: ServiceCategoryId;
  name: string;
  basePrice: number;
  active: boolean;
  isCustom: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WorkOrder {
  id: string;
  ownerId: string;
  workshopId: string;
  workshopName: string;
  orderNumber: number;
  trackingCode: string;
  isQuote: boolean;
  jobType: JobType;
  status: WorkOrderStatus;
  customerId: string;
  customerName: string;
  customerPhone: string;
  bikeId: string;
  bikeBrand: string;
  bikeModel: string;
  bikeSerial: string;
  bikeYear: string;
  assignedMechanic: string;
  suggestedDeliveryDate: string;
  laborDiscountPct: number;
  billByHour: boolean;
  hoursWorked: number;
  hourlyRate: number;
  tasks: WorkOrderTask[];
  parts: WorkOrderPart[];
  checklist: ChecklistItem[];
  forkSetup?: SuspensionSetup;
  shockSetup?: SuspensionSetup;
  motorSetup?: MotorSetup;
  mechanicNotes: string;
  proposedMaintenance: string;
  photos: string[];
  subtotalServices: number;
  totalDiscounts: number;
  subtotalParts: number;
  totalAmount: number;
  depositAmount: number;
  finalBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface BookingRequest {
  id: string;
  ownerId: string;
  workshopId: string;
  workshopName: string;
  cyclistName: string;
  cyclistPhone: string;
  cyclistEmail: string;
  bikeDescription: string;
  preferredDate: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'converted' | 'declined';
  createdAt: string;
  updatedAt: string;
}

export interface PublicWorkshop {
  id: string;
  name: string;
  slug: string;
  country: string;
  city: string;
  address: string;
  phone: string;
  whatsapp: string;
  currency: CurrencyCode;
  aimpbCertified: boolean;
  aimpbCertCode: string;
}

export interface PublicTrackingInfo {
  trackingCode: string;
  orderNumber: number;
  isQuote: boolean;
  jobType: JobType;
  status: WorkOrderStatus;
  customerFirstName: string;
  bikeBrand: string;
  bikeModel: string;
  bikeSerial: string;
  bikeYear: string;
  assignedMechanic: string;
  suggestedDeliveryDate: string;
  tasks: Array<{ name: string; category: string; completed: boolean; price: number }>;
  parts: Array<{ name: string; qty: number; unitPrice: number }>;
  checklistDone: number;
  checklistTotal: number;
  forkSetup?: SuspensionSetup | null;
  shockSetup?: SuspensionSetup | null;
  motorSetup?: MotorSetup | null;
  mechanicNotes: string;
  proposedMaintenance: string;
  photos: string[];
  totalAmount: number;
  depositAmount: number;
  finalBalance: number;
  createdAt: string;
  updatedAt: string;
  workshop: {
    name: string;
    whatsapp: string;
    phone: string;
    currency: CurrencyCode;
    aimpbCertified: boolean;
    aimpbCertCode: string;
    city: string;
    country: string;
  };
}
