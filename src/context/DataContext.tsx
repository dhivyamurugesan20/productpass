import React, { createContext, useCallback, useContext, useState } from 'react';
import type {
  AppNotification,
  DatabaseState,
  OwnershipTransfer,
  Product,
  ProductCategory,
  RegistrationStatus,
  ServiceRecord,
  ServiceStatus,
  User,
  UserRole,
  VerificationLog,
} from '../types';
import { storageService } from '../services/storageService';
import { generateId } from '../utils/formatters';
import { addMonths } from '../utils/warranty';
import { useAuth } from './AuthContext';

export interface NewProductInput {
  name: string;
  category: string;
  brand: string;
  modelNumber: string;
  serialNumber: string;
  manufacturingDate: string;
  warrantyDurationMonths: number;
  description: string;
  imageUrl?: string;
  initialOwnerEmail?: string;
}

export interface NewServiceRecordInput {
  productId: string;
  technicianName: string;
  issueSummary: string;
  description: string;
  serviceDate: string;
  status: ServiceStatus;
  replacementParts: string;
  serviceCost: number;
}

interface DataContextValue {
  products: Product[];
  serviceRecords: ServiceRecord[];
  transfers: OwnershipTransfer[];
  notifications: AppNotification[];
  categories: ProductCategory[];
  verificationLogs: VerificationLog[];
  registerProduct: (input: NewProductInput) => Product;
  updateProduct: (productId: string, updates: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  updateProductStatus: (productId: string, status: RegistrationStatus) => void;
  verifyProductById: (rawId: string, method: VerificationLog['method']) => {
    product: Product | null;
    result: 'Verified Product' | 'Unregistered Product' | 'Suspicious or Invalid Identity';
  };
  addServiceRecord: (input: NewServiceRecordInput) => ServiceRecord | null;
  updateServiceRecord: (recordId: string, updates: Partial<ServiceRecord>) => void;
  initiateTransfer: (productId: string, toEmail: string, note?: string) => { ok: boolean; error?: string };
  respondToTransfer: (transferId: string, decision: 'Accepted' | 'Rejected') => { ok: boolean; error?: string };
  cancelTransfer: (transferId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (user: User | null) => void;
  deleteNotification: (id: string) => void;
  addCategory: (name: string, description: string) => void;
  deleteCategory: (id: string) => void;
  resetDemoData: () => void;
  getVisibleNotifications: (user: User | null) => AppNotification[];
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

function saveDbSlice(updater: (db: DatabaseState) => DatabaseState): DatabaseState {
  const current = storageService.loadDatabase();
  const next = updater(current);
  storageService.saveDatabase(next);
  return next;
}

function makeNotification(
  title: string,
  message: string,
  type: AppNotification['type'],
  targetRoles: UserRole[],
  options?: { targetUserId?: string; link?: string }
): AppNotification {
  return {
    id: generateId('NTF'),
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
    targetRoles,
    targetUserId: options?.targetUserId,
    link: options?.link,
  };
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user, users, refreshFromStorage } = useAuth();
  const initialDb = storageService.loadDatabase();

  const [products, setProducts] = useState<Product[]>(initialDb.products);
  const [serviceRecords, setServiceRecords] = useState<ServiceRecord[]>(initialDb.serviceRecords);
  const [transfers, setTransfers] = useState<OwnershipTransfer[]>(initialDb.transfers);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialDb.notifications);
  const [categories, setCategories] = useState<ProductCategory[]>(initialDb.categories);
  const [verificationLogs, setVerificationLogs] = useState<VerificationLog[]>(initialDb.verificationLogs);

  const syncStateFromDb = useCallback((db: DatabaseState) => {
    setProducts(db.products);
    setServiceRecords(db.serviceRecords);
    setTransfers(db.transfers);
    setNotifications(db.notifications);
    setCategories(db.categories);
    setVerificationLogs(db.verificationLogs);
  }, []);

  const registerProduct = useCallback(
    (input: NewProductInput): Product => {
      const today = new Date().toISOString().split('T')[0];
      const productId = `PP-2026-${Math.floor(1021 + Math.random() * 8900)}`;
      const matchedOwner = input.initialOwnerEmail
        ? users.find((u) => u.email.toLowerCase() === input.initialOwnerEmail!.trim().toLowerCase())
        : null;

      const product: Product = {
        id: productId,
        name: input.name.trim(),
        category: input.category,
        brand: input.brand.trim(),
        modelNumber: input.modelNumber.trim(),
        serialNumber: input.serialNumber.trim().toUpperCase(),
        manufacturerId: user?.id || 'usr-mfg-1',
        manufacturerName: user?.organization || user?.name || 'Authorized Manufacturer',
        currentOwnerId: matchedOwner ? matchedOwner.id : user?.role === 'customer' ? user.id : null,
        currentOwnerName: matchedOwner ? matchedOwner.name : user?.role === 'customer' ? user.name : null,
        currentOwnerEmail: matchedOwner
          ? matchedOwner.email
          : user?.role === 'customer'
          ? user.email
          : input.initialOwnerEmail?.trim() || null,
        manufacturingDate: input.manufacturingDate,
        registeredDate: today,
        warrantyStartDate: today,
        warrantyDurationMonths: input.warrantyDurationMonths,
        warrantyEndDate: addMonths(today, input.warrantyDurationMonths),
        description: input.description.trim(),
        imageUrl: input.imageUrl?.trim() || undefined,
        registrationStatus: 'Verified',
        verificationCount: 0,
        ownershipHistory:
          matchedOwner || user?.role === 'customer'
            ? [
                {
                  ownerId: matchedOwner?.id || user!.id,
                  ownerName: matchedOwner?.name || user!.name,
                  ownerEmail: matchedOwner?.email || user!.email,
                  acquiredDate: today,
                  note: 'Initial registration',
                },
              ]
            : [],
      };

      const notif = makeNotification(
        'New product registered',
        `${product.name} (${product.id}) was assigned a unique digital identity and QR code.`,
        'registration',
        ['admin', 'manufacturer', 'customer'],
        { targetUserId: matchedOwner?.id || user?.id, link: `/products/${product.id}` }
      );

      const nextDb = saveDbSlice((db) => ({
        ...db,
        products: [product, ...db.products],
        notifications: [notif, ...db.notifications],
      }));
      syncStateFromDb(nextDb);
      return product;
    },
    [syncStateFromDb, user, users]
  );

  const updateProduct = useCallback(
    (productId: string, updates: Partial<Product>) => {
      const nextDb = saveDbSlice((db) => ({
        ...db,
        products: db.products.map((p) => {
          if (p.id !== productId) return p;
          const next = { ...p, ...updates };
          if (updates.warrantyDurationMonths !== undefined || updates.warrantyStartDate !== undefined) {
            next.warrantyEndDate = addMonths(next.warrantyStartDate, next.warrantyDurationMonths);
          }
          return next;
        }),
      }));
      syncStateFromDb(nextDb);
    },
    [syncStateFromDb]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      const nextDb = saveDbSlice((db) => ({
        ...db,
        products: db.products.filter((p) => p.id !== productId),
        serviceRecords: db.serviceRecords.filter((s) => s.productId !== productId),
        transfers: db.transfers.filter((t) => t.productId !== productId),
        verificationLogs: db.verificationLogs.filter((v) => v.productId !== productId),
      }));
      syncStateFromDb(nextDb);
    },
    [syncStateFromDb]
  );

  const updateProductStatus = useCallback(
    (productId: string, status: RegistrationStatus) => {
      const nextDb = saveDbSlice((db) => ({
        ...db,
        products: db.products.map((p) => (p.id === productId ? { ...p, registrationStatus: status } : p)),
      }));
      syncStateFromDb(nextDb);
    },
    [syncStateFromDb]
  );

  const verifyProductById = useCallback(
    (rawId: string, method: VerificationLog['method']) => {
      const needle = rawId.trim().toLowerCase();
      const db = storageService.loadDatabase();
      const found = db.products.find(
        (p) => p.id.toLowerCase() === needle || p.serialNumber.toLowerCase() === needle
      );

      let result: VerificationLog['result'];
      if (!found) {
        result = 'Unregistered Product';
      } else if (found.registrationStatus === 'Flagged') {
        result = 'Suspicious or Invalid Identity';
      } else if (found.registrationStatus === 'Pending') {
        result = 'Unregistered Product';
      } else {
        result = 'Verified Product';
      }

      const log: VerificationLog = {
        id: generateId('VLG'),
        productId: found ? found.id : rawId.trim() || 'UNKNOWN',
        timestamp: new Date().toISOString(),
        result,
        method,
      };

      const nextDb = saveDbSlice((curr) => ({
        ...curr,
        products: found
          ? curr.products.map((p) =>
              p.id === found.id
                ? {
                    ...p,
                    verificationCount: p.verificationCount + 1,
                    lastVerifiedAt: log.timestamp,
                  }
                : p
            )
          : curr.products,
        verificationLogs: [log, ...curr.verificationLogs.slice(0, 99)],
      }));

      syncStateFromDb(nextDb);
      return { product: found ? nextDb.products.find((p) => p.id === found.id) ?? found : null, result };
    },
    [syncStateFromDb]
  );

  const addServiceRecord = useCallback(
    (input: NewServiceRecordInput): ServiceRecord | null => {
      const product = products.find((p) => p.id === input.productId);
      if (!product) return null;

      const record: ServiceRecord = {
        id: generateId('SRV'),
        productId: product.id,
        productName: product.name,
        serialNumber: product.serialNumber,
        serviceCenterId: user?.id || 'usr-srv-1',
        serviceCenterName: user?.organization || user?.name || 'Authorized Service Center',
        technicianName: input.technicianName.trim(),
        issueSummary: input.issueSummary.trim(),
        description: input.description.trim(),
        serviceDate: input.serviceDate,
        status: input.status,
        replacementParts: input.replacementParts.trim() || 'None required',
        serviceCost: Number(input.serviceCost) || 0,
        updatedAt: new Date().toISOString(),
      };

      const notif = makeNotification(
        'Service record logged',
        `${product.name} (${product.id}) — ${record.issueSummary} [${record.status}].`,
        'service',
        ['admin', 'service', 'customer', 'manufacturer'],
        { targetUserId: product.currentOwnerId || undefined, link: '/service-history' }
      );

      const nextDb = saveDbSlice((db) => ({
        ...db,
        serviceRecords: [record, ...db.serviceRecords],
        notifications: [notif, ...db.notifications],
      }));
      syncStateFromDb(nextDb);
      return record;
    },
    [products, syncStateFromDb, user]
  );

  const updateServiceRecord = useCallback(
    (recordId: string, updates: Partial<ServiceRecord>) => {
      const existing = serviceRecords.find((s) => s.id === recordId);
      const nextDb = saveDbSlice((db) => {
        const nextRecords = db.serviceRecords.map((r) =>
          r.id === recordId ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
        );
        const nextNotifs = existing
          ? [
              makeNotification(
                'Service record updated',
                `${existing.productName} status updated to ${updates.status || existing.status}.`,
                'service',
                ['admin', 'service', 'customer'],
                { link: '/service-history' }
              ),
              ...db.notifications,
            ]
          : db.notifications;
        return { ...db, serviceRecords: nextRecords, notifications: nextNotifs };
      });
      syncStateFromDb(nextDb);
    },
    [serviceRecords, syncStateFromDb]
  );

  const initiateTransfer = useCallback(
    (productId: string, toEmail: string, note?: string) => {
      const normalized = toEmail.trim().toLowerCase();
      if (!normalized || !normalized.includes('@')) {
        return { ok: false, error: 'Enter a valid registered email address.' };
      }
      const product = products.find((p) => p.id === productId);
      if (!product) {
        return { ok: false, error: 'Selected product was not found.' };
      }
      if (user && normalized === user.email.toLowerCase()) {
        return { ok: false, error: 'You cannot transfer a product to your own email.' };
      }
      if (transfers.some((t) => t.productId === productId && t.status === 'Pending')) {
        return { ok: false, error: 'A pending ownership transfer already exists for this product.' };
      }
      const recipient = users.find((u) => u.email.toLowerCase() === normalized);
      if (!recipient) {
        return {
          ok: false,
          error: 'No registered ProductPass account matches that email. Try daniel.chen@example.com or maya.patel@example.com.',
        };
      }

      const transfer: OwnershipTransfer = {
        id: generateId('TRF'),
        productId: product.id,
        productName: product.name,
        serialNumber: product.serialNumber,
        fromOwnerId: user?.id || product.currentOwnerId || 'usr-cust-1',
        fromOwnerName: user?.name || product.currentOwnerName || 'Current Owner',
        fromOwnerEmail: user?.email || product.currentOwnerEmail || '',
        toOwnerId: recipient.id,
        toOwnerName: recipient.name,
        toOwnerEmail: recipient.email,
        status: 'Pending',
        requestedAt: new Date().toISOString(),
        note: note?.trim() || undefined,
      };

      const notif = makeNotification(
        'Ownership transfer request received',
        `${transfer.fromOwnerName} requested to transfer ${product.name} (${product.id}) to ${recipient.name}.`,
        'transfer',
        ['customer', 'admin'],
        { targetUserId: recipient.id, link: '/transfers' }
      );

      const nextDb = saveDbSlice((db) => ({
        ...db,
        transfers: [transfer, ...db.transfers],
        notifications: [notif, ...db.notifications],
      }));
      syncStateFromDb(nextDb);
      return { ok: true };
    },
    [products, syncStateFromDb, transfers, user, users]
  );

  const respondToTransfer = useCallback(
    (transferId: string, decision: 'Accepted' | 'Rejected') => {
      const transfer = transfers.find((t) => t.id === transferId);
      if (!transfer) return { ok: false, error: 'Transfer request not found.' };
      if (transfer.status !== 'Pending') return { ok: false, error: 'Transfer has already been processed.' };

      const today = new Date().toISOString().split('T')[0];
      const nowIso = new Date().toISOString();

      const nextDb = saveDbSlice((db) => {
        const nextTransfers = db.transfers.map((t) =>
          t.id === transferId ? { ...t, status: decision, respondedAt: nowIso } : t
        );

        const nextProducts =
          decision === 'Accepted'
            ? db.products.map((p) => {
                if (p.id !== transfer.productId) return p;
                const closedHistory = p.ownershipHistory.map((h, idx) =>
                  idx === p.ownershipHistory.length - 1 && !h.relinquishedDate
                    ? { ...h, relinquishedDate: today }
                    : h
                );
                const newEntry = {
                  ownerId: transfer.toOwnerId || 'usr-cust-new',
                  ownerName: transfer.toOwnerName,
                  ownerEmail: transfer.toOwnerEmail,
                  acquiredDate: today,
                  note: transfer.note || 'Ownership transfer accepted',
                };
                return {
                  ...p,
                  currentOwnerId: transfer.toOwnerId,
                  currentOwnerName: transfer.toOwnerName,
                  currentOwnerEmail: transfer.toOwnerEmail,
                  ownershipHistory: [...closedHistory, newEntry],
                };
              })
            : db.products;

        const notif = makeNotification(
          decision === 'Accepted' ? 'Ownership transfer accepted' : 'Ownership transfer rejected',
          `${transfer.toOwnerName} ${decision.toLowerCase()} the transfer of ${transfer.productName} (${transfer.productId}).`,
          'transfer',
          ['customer', 'admin', 'manufacturer'],
          { targetUserId: transfer.fromOwnerId, link: `/products/${transfer.productId}` }
        );

        return {
          ...db,
          transfers: nextTransfers,
          products: nextProducts,
          notifications: [notif, ...db.notifications],
        };
      });

      syncStateFromDb(nextDb);
      return { ok: true };
    },
    [syncStateFromDb, transfers]
  );

  const cancelTransfer = useCallback(
    (transferId: string) => {
      const nextDb = saveDbSlice((db) => ({
        ...db,
        transfers: db.transfers.map((t) =>
          t.id === transferId ? { ...t, status: 'Cancelled', respondedAt: new Date().toISOString() } : t
        ),
      }));
      syncStateFromDb(nextDb);
    },
    [syncStateFromDb]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      const nextDb = saveDbSlice((db) => ({
        ...db,
        notifications: db.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
      syncStateFromDb(nextDb);
    },
    [syncStateFromDb]
  );

  const markAllNotificationsRead = useCallback(
    (activeUser: User | null) => {
      const nextDb = saveDbSlice((db) => ({
        ...db,
        notifications: db.notifications.map((n) => {
          if (!activeUser) return { ...n, read: true };
          const visible =
            n.targetUserId === activeUser.id ||
            activeUser.role === 'admin' ||
            (!n.targetUserId && n.targetRoles.includes(activeUser.role));
          return visible ? { ...n, read: true } : n;
        }),
      }));
      syncStateFromDb(nextDb);
    },
    [syncStateFromDb]
  );

  const deleteNotification = useCallback(
    (id: string) => {
      const nextDb = saveDbSlice((db) => ({
        ...db,
        notifications: db.notifications.filter((n) => n.id !== id),
      }));
      syncStateFromDb(nextDb);
    },
    [syncStateFromDb]
  );

  const addCategory = useCallback(
    (name: string, description: string) => {
      const trimmedName = name.trim();
      if (!trimmedName) return;
      const nextDb = saveDbSlice((db) => {
        if (db.categories.some((c) => c.name.toLowerCase() === trimmedName.toLowerCase())) {
          return db;
        }
        return {
          ...db,
          categories: [
            ...db.categories,
            { id: generateId('CAT'), name: trimmedName, description: description.trim() },
          ],
        };
      });
      syncStateFromDb(nextDb);
    },
    [syncStateFromDb]
  );

  const deleteCategory = useCallback(
    (id: string) => {
      const nextDb = saveDbSlice((db) => ({
        ...db,
        categories: db.categories.filter((c) => c.id !== id),
      }));
      syncStateFromDb(nextDb);
    },
    [syncStateFromDb]
  );

  const resetDemoData = useCallback(() => {
    const fresh = storageService.resetDatabase();
    syncStateFromDb(fresh);
    refreshFromStorage();
  }, [refreshFromStorage, syncStateFromDb]);

  const getVisibleNotifications = useCallback(
    (activeUser: User | null) => {
      if (!activeUser) return [];
      if (activeUser.role === 'admin') return notifications;
      return notifications.filter(
        (n) =>
          n.targetUserId === activeUser.id ||
          (!n.targetUserId && n.targetRoles.includes(activeUser.role))
      );
    },
    [notifications]
  );

  return (
    <DataContext.Provider
      value={{
        products,
        serviceRecords,
        transfers,
        notifications,
        categories,
        verificationLogs,
        registerProduct,
        updateProduct,
        deleteProduct,
        updateProductStatus,
        verifyProductById,
        addServiceRecord,
        updateServiceRecord,
        initiateTransfer,
        respondToTransfer,
        cancelTransfer,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        addCategory,
        deleteCategory,
        resetDemoData,
        getVisibleNotifications,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used within DataProvider');
  }
  return ctx;
}
