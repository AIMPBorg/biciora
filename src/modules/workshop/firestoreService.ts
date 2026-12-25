import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  DEFAULT_CHECKLIST_TEMPLATES,
  DEFAULT_SERVICE_CATALOG,
  scalePriceForCurrency,
} from '../../data/defaultCatalog';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import type {
  Bike,
  BookingRequest,
  CurrencyCode,
  Customer,
  Locale,
  ServiceCatalogItem,
  WorkOrder,
  Workshop,
} from '../../types/domain';

export function subscribeOwnerWorkshops(
  ownerId: string,
  cb: (items: Workshop[]) => void,
): Unsubscribe {
  const q = query(collection(db, 'workshops'), where('ownerId', '==', ownerId));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Workshop, 'id'>) }));
      cb(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'workshops'),
  );
}

export function subscribeOwnerCollection<T extends { id: string }>(
  colName: 'customers' | 'bikes' | 'serviceCatalog' | 'workOrders' | 'bookingRequests',
  ownerId: string,
  workshopId: string,
  cb: (items: T[]) => void,
): Unsubscribe {
  const q = query(
    collection(db, colName),
    where('ownerId', '==', ownerId),
    where('workshopId', '==', workshopId),
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
      cb(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, colName),
  );
}

export async function createWorkshopWithSeed(
  ownerId: string,
  input: {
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
  },
): Promise<string> {
  const now = new Date().toISOString();
  try {
    const wsRef = await addDoc(collection(db, 'workshops'), {
      ownerId,
      name: input.name.trim(),
      slug: input.slug.trim().toLowerCase(),
      country: input.country.trim(),
      city: input.city.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      whatsapp: input.whatsapp.trim(),
      currency: input.currency,
      locale: input.locale,
      hourlyRate: Number(input.hourlyRate || 0),
      aimpbCertified: Boolean(input.aimpbCertified),
      aimpbCertCode: input.aimpbCertified ? input.aimpbCertCode.trim() : '',
      isPublic: Boolean(input.isPublic),
      checklistTemplates: DEFAULT_CHECKLIST_TEMPLATES[input.locale] || DEFAULT_CHECKLIST_TEMPLATES.es,
      nextOrderNumber: 1,
      createdAt: now,
      updatedAt: now,
    });

    // Seed the 11-category default service catalog in a single batch
    const batch = writeBatch(db);
    for (const seed of DEFAULT_SERVICE_CATALOG) {
      const ref = doc(collection(db, 'serviceCatalog'));
      batch.set(ref, {
        ownerId,
        workshopId: wsRef.id,
        category: seed.category,
        name: seed.names[input.locale] || seed.names.es,
        basePrice: scalePriceForCurrency(seed.usdRef, input.currency),
        active: true,
        isCustom: false,
        createdAt: now,
        updatedAt: now,
      });
    }
    await batch.commit();
    return wsRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'workshops');
  }
}

export async function updateWorkshop(
  workshopId: string,
  updates: Partial<Omit<Workshop, 'id' | 'ownerId' | 'createdAt'>>,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'workshops', workshopId), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `workshops/${workshopId}`);
  }
}

export async function createCustomer(
  ownerId: string,
  workshopId: string,
  data: Pick<Customer, 'name' | 'phone' | 'email' | 'notes'>,
): Promise<string> {
  const now = new Date().toISOString();
  try {
    const ref = await addDoc(collection(db, 'customers'), {
      ownerId,
      workshopId,
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email.trim(),
      notes: data.notes.trim(),
      createdAt: now,
      updatedAt: now,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'customers');
  }
}

export async function updateCustomer(
  customerId: string,
  data: Partial<Pick<Customer, 'name' | 'phone' | 'email' | 'notes'>>,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'customers', customerId), {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `customers/${customerId}`);
  }
}

export async function deleteCustomer(customerId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'customers', customerId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `customers/${customerId}`);
  }
}

export async function createBike(
  ownerId: string,
  workshopId: string,
  data: Omit<Bike, 'id' | 'ownerId' | 'workshopId' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const now = new Date().toISOString();
  try {
    const ref = await addDoc(collection(db, 'bikes'), {
      ownerId,
      workshopId,
      ...data,
      createdAt: now,
      updatedAt: now,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'bikes');
  }
}

export async function deleteBike(bikeId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'bikes', bikeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `bikes/${bikeId}`);
  }
}

export async function createCatalogItem(
  ownerId: string,
  workshopId: string,
  data: Pick<ServiceCatalogItem, 'category' | 'name' | 'basePrice' | 'active' | 'isCustom'>,
): Promise<string> {
  const now = new Date().toISOString();
  try {
    const ref = await addDoc(collection(db, 'serviceCatalog'), {
      ownerId,
      workshopId,
      category: data.category,
      name: data.name.trim(),
      basePrice: Number(data.basePrice || 0),
      active: Boolean(data.active),
      isCustom: Boolean(data.isCustom),
      createdAt: now,
      updatedAt: now,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'serviceCatalog');
  }
}

export async function updateCatalogItem(
  itemId: string,
  updates: Partial<Pick<ServiceCatalogItem, 'category' | 'name' | 'basePrice' | 'active'>>,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'serviceCatalog', itemId), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `serviceCatalog/${itemId}`);
  }
}

export async function deleteCatalogItem(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'serviceCatalog', itemId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `serviceCatalog/${itemId}`);
  }
}

export async function createWorkOrder(
  ownerId: string,
  workshop: Workshop,
  orderData: Omit<WorkOrder, 'id' | 'ownerId' | 'workshopId' | 'workshopName' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  const now = new Date().toISOString();
  try {
    const ref = await addDoc(collection(db, 'workOrders'), {
      ...orderData,
      ownerId,
      workshopId: workshop.id,
      workshopName: workshop.name,
      createdAt: now,
      updatedAt: now,
    });
    await updateDoc(doc(db, 'workshops', workshop.id), {
      nextOrderNumber: Math.max(Number(workshop.nextOrderNumber || 1), orderData.orderNumber) + 1,
      updatedAt: now,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'workOrders');
  }
}

export async function updateWorkOrder(
  orderId: string,
  updates: Partial<Omit<WorkOrder, 'id' | 'ownerId' | 'workshopId' | 'createdAt'>>,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'workOrders', orderId), {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `workOrders/${orderId}`);
  }
}

export async function deleteWorkOrder(orderId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'workOrders', orderId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `workOrders/${orderId}`);
  }
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingRequest['status'],
): Promise<void> {
  try {
    await updateDoc(doc(db, 'bookingRequests', bookingId), {
      status,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `bookingRequests/${bookingId}`);
  }
}
