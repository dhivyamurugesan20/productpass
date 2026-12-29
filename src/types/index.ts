export type UserRole = 'admin' | 'manufacturer' | 'customer' | 'service';

export type AccountStatus = 'active' | 'suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  organization?: string;
  phone?: string;
  location?: string;
  status: AccountStatus;
  createdAt: string;
}

export type RegistrationStatus = 'Verified' | 'Pending' | 'Flagged';

export type ServiceStatus = 'Pending' | 'In Progress' | 'Completed' | 'Rejected';

export type TransferStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Cancelled';

export type WarrantyState = 'Active' | 'Expiring Soon' | 'Expired';

export interface OwnershipHistoryEntry {
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  acquiredDate: string;
  relinquishedDate?: string;
  note?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  brand: string;
  modelNumber: string;
  serialNumber: string;
  manufacturerId: string;
  manufacturerName: string;
  currentOwnerId: string | null;
  currentOwnerName: string | null;
  currentOwnerEmail: string | null;
  manufacturingDate: string;
  registeredDate: string;
  warrantyStartDate: string;
  warrantyDurationMonths: number;
  warrantyEndDate: string;
  description: string;
  imageUrl?: string;
  registrationStatus: RegistrationStatus;
  verificationCount: number;
  lastVerifiedAt?: string;
  ownershipHistory: OwnershipHistoryEntry[];
}

export interface ServiceRecord {
  id: string;
  productId: string;
  productName: string;
  serialNumber: string;
  serviceCenterId: string;
  serviceCenterName: string;
  technicianName: string;
  issueSummary: string;
  description: string;
  serviceDate: string;
  status: ServiceStatus;
  replacementParts: string;
  serviceCost: number;
  updatedAt: string;
}

export interface OwnershipTransfer {
  id: string;
  productId: string;
  productName: string;
  serialNumber: string;
  fromOwnerId: string;
  fromOwnerName: string;
  fromOwnerEmail: string;
  toOwnerId: string | null;
  toOwnerName: string;
  toOwnerEmail: string;
  status: TransferStatus;
  requestedAt: string;
  respondedAt?: string;
  note?: string;
}

export type NotificationType = 'registration' | 'transfer' | 'warranty' | 'service' | 'system';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  targetRoles: UserRole[];
  targetUserId?: string;
  link?: string;
}

export interface ProductCategory {
  id: string;
  name: string;
  description: string;
}

export interface ActivityEvent {
  id: string;
  date: string;
  title: string;
  description: string;
  category: 'registration' | 'warranty' | 'service' | 'transfer' | 'verification';
  productId?: string;
}

export interface VerificationLog {
  id: string;
  productId: string;
  timestamp: string;
  result: 'Verified Product' | 'Unregistered Product' | 'Suspicious or Invalid Identity';
  method: 'QR Scan' | 'Manual Entry' | 'Direct Link';
}

export interface DatabaseState {
  users: User[];
  products: Product[];
  serviceRecords: ServiceRecord[];
  transfers: OwnershipTransfer[];
  notifications: AppNotification[];
  categories: ProductCategory[];
  verificationLogs: VerificationLog[];
}
