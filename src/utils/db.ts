/**
 * IndexedDB & Local Storage Manager for Privacy & History Audit Trail
 * 100% Client-Side Local Persistence
 */

import { VerificationReport } from '../types/forensics';

const DB_NAME = 'MultimediaForensicsDB';
const DB_VERSION = 1;
const STORE_REPORTS = 'verification_reports';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_REPORTS)) {
        const store = db.createObjectStore(STORE_REPORTS, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
        store.createIndex('fileName', 'fileName', { unique: false });
        store.createIndex('verdict', 'verdict', { unique: false });
      }
    };
  });
}

export async function saveReportLocally(report: VerificationReport): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_REPORTS, 'readwrite');
      const store = tx.objectStore(STORE_REPORTS);
      // Exclude large dataURLs if needed or store stripped thumbnail for memory safety
      const recordToSave = {
        ...report,
        // keep previewUrl safe
        previewUrl: report.previewUrl.startsWith('blob:') ? '' : report.previewUrl,
      };
      const req = store.put(recordToSave);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to save report to IndexedDB, falling back to localStorage', err);
    try {
      const existing = JSON.parse(localStorage.getItem('forensic_recent_reports') || '[]');
      const simplified = {
        id: report.id,
        timestamp: report.timestamp,
        fileName: report.fileName,
        fileSize: report.fileSize,
        verdict: report.verdict,
        score: report.scores.overall,
      };
      existing.unshift(simplified);
      localStorage.setItem('forensic_recent_reports', JSON.stringify(existing.slice(0, 20)));
    } catch (e) {
      console.error('LocalStorage write failed', e);
    }
  }
}

export async function getAllReports(): Promise<VerificationReport[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_REPORTS, 'readonly');
      const store = tx.objectStore(STORE_REPORTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const reports = (req.result as VerificationReport[]) || [];
        reports.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        resolve(reports);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function deleteReportById(id: string): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_REPORTS, 'readwrite');
      const store = tx.objectStore(STORE_REPORTS);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.error('Delete report error', e);
  }
}

export async function clearAllLocalData(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_REPORTS, 'readwrite');
      const store = tx.objectStore(STORE_REPORTS);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.warn('IndexedDB clear warning', e);
  }
  localStorage.clear();
  sessionStorage.clear();
}
