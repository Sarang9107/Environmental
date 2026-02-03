import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  DocumentData,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  User,
  Dataset,
  RetentionRule,
  AuditLog,
  UserRole,
  SensitivityLevel,
} from '@/types';

/**
 * User operations
 */
export const userService = {
  async createUser(uid: string, email: string, role: UserRole): Promise<void> {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      email,
      role,
      createdAt: Timestamp.now(),
    }).catch(() => {
      // If document doesn't exist, create it
      return addDoc(collection(db, 'users'), {
        uid,
        email,
        role,
        createdAt: Timestamp.now(),
      });
    });
  },

  async getUser(uid: string): Promise<User | null> {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) {
      // Try to find by uid field
      const q = query(collection(db, 'users'), where('uid', '==', uid));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const data = querySnapshot.docs[0].data();
        return {
          uid: data.uid,
          email: data.email,
          role: data.role,
          createdAt: data.createdAt.toDate(),
          displayName: data.displayName,
        };
      }
      
      return null;
    }

    const data = userSnap.data();
    return {
      uid: userSnap.id,
      email: data.email,
      role: data.role,
      createdAt: data.createdAt.toDate(),
      displayName: data.displayName,
    };
  },

  async getAllUsers(): Promise<User[]> {
    const usersSnapshot = await getDocs(collection(db, 'users'));
    return usersSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        uid: doc.id,
        email: data.email,
        role: data.role,
        createdAt: data.createdAt.toDate(),
        displayName: data.displayName,
      };
    });
  },

  async updateUserRole(uid: string, role: UserRole): Promise<void> {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, { role });
  },
};

/**
 * Dataset operations
 */
export const datasetService = {
  async createDataset(dataset: Omit<Dataset, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'datasets'), {
      ...dataset,
      createdAt: Timestamp.fromDate(dataset.createdAt),
      expiresAt: Timestamp.fromDate(dataset.expiresAt),
    });
    return docRef.id;
  },

  async getDataset(id: string): Promise<Dataset | null> {
    const docRef = doc(db, 'datasets', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) return null;

    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: data.createdAt.toDate(),
      expiresAt: data.expiresAt.toDate(),
    } as Dataset;
  },

  async getDatasets(filters?: {
    owner?: string;
    sensitivityLevel?: SensitivityLevel;
    dataType?: string;
  }): Promise<Dataset[]> {
    console.log('getDatasets called with filters:', filters);
    const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];

    if (filters?.owner) {
      constraints.unshift(where('owner', '==', filters.owner));
    }
    if (filters?.sensitivityLevel) {
      constraints.unshift(where('sensitivityLevel', '==', filters.sensitivityLevel));
    }

    const q = query(collection(db, 'datasets'), ...constraints);
    console.log('Executing query with constraints:', constraints.length);
    const querySnapshot = await getDocs(q);
    console.log('Query returned docs:', querySnapshot.docs.length);

    let datasets = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate(),
        expiresAt: data.expiresAt.toDate(),
      } as Dataset;
    });

    console.log('Mapped datasets:', datasets.length);

    // Apply additional filters that can't be done at query level
    if (filters?.dataType) {
      datasets = datasets.filter((d) => d.dataType === filters.dataType);
    }

    console.log('Final datasets count:', datasets.length);
    return datasets;
  },

  async updateDataset(id: string, updates: Partial<Dataset>): Promise<void> {
    const docRef = doc(db, 'datasets', id);
    const updateData: any = { ...updates };
    
    if (updates.createdAt) {
      updateData.createdAt = Timestamp.fromDate(updates.createdAt);
    }
    if (updates.expiresAt) {
      updateData.expiresAt = Timestamp.fromDate(updates.expiresAt);
    }
    
    await updateDoc(docRef, updateData);
  },

  async deleteDataset(id: string): Promise<void> {
    const docRef = doc(db, 'datasets', id);
    await deleteDoc(docRef);
  },

  async getExpiredDatasets(): Promise<Dataset[]> {
    const now = Timestamp.now();
    const q = query(
      collection(db, 'datasets'),
      where('expiresAt', '<=', now)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate(),
        expiresAt: data.expiresAt.toDate(),
      } as Dataset;
    });
  },
};

/**
 * Retention rule operations
 */
export const retentionRuleService = {
  async createRule(rule: Omit<RetentionRule, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'retentionRules'), {
      ...rule,
      createdAt: Timestamp.fromDate(rule.createdAt),
      updatedAt: Timestamp.fromDate(rule.updatedAt),
    });
    return docRef.id;
  },

  async getRules(): Promise<RetentionRule[]> {
    const querySnapshot = await getDocs(collection(db, 'retentionRules'));
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as RetentionRule;
    });
  },

  async updateRule(id: string, updates: Partial<RetentionRule>): Promise<void> {
    const docRef = doc(db, 'retentionRules', id);
    const updateData: any = { ...updates, updatedAt: Timestamp.now() };
    await updateDoc(docRef, updateData);
  },

  async deleteRule(id: string): Promise<void> {
    const docRef = doc(db, 'retentionRules', id);
    await deleteDoc(docRef);
  },
};

/**
 * Audit log operations
 */
export const auditLogService = {
  async createLog(log: Omit<AuditLog, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'auditLogs'), {
      ...log,
      timestamp: Timestamp.fromDate(log.timestamp),
    });
    return docRef.id;
  },

  async getLogs(filters?: {
    userId?: string;
    action?: string;
    limit?: number;
  }): Promise<AuditLog[]> {
    const constraints: QueryConstraint[] = [orderBy('timestamp', 'desc')];

    if (filters?.userId) {
      constraints.unshift(where('userId', '==', filters.userId));
    }
    if (filters?.action) {
      constraints.unshift(where('action', '==', filters.action));
    }
    if (filters?.limit) {
      constraints.push(limit(filters.limit));
    }

    const q = query(collection(db, 'auditLogs'), ...constraints);
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        timestamp: data.timestamp.toDate(),
      } as AuditLog;
    });
  },

  async getRecentLogs(limitCount: number = 50): Promise<AuditLog[]> {
    const q = query(
      collection(db, 'auditLogs'),
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        timestamp: data.timestamp.toDate(),
      } as AuditLog;
    });
  },
};
