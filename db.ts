
// IndexedDB Wrapper for handling Large Files (Images/Videos)
// This enables storage up to the user's disk limit (can support 50GB+ depending on device)

const DB_NAME = 'BKAcademy_LargeDB';
const STORE_NAME = 'media_files';
const DB_VERSION = 1;

// Request Persistent Storage to prevent browser from auto-clearing data
const requestPersistentStorage = async () => {
  if (navigator.storage && navigator.storage.persist) {
    const isPersisted = await navigator.storage.persisted();
    if (!isPersisted) {
      const granted = await navigator.storage.persist();
      console.log(`Persistent storage granted: ${granted}`);
    }
  }
};

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise(async (resolve, reject) => {
    // Try to get persistent permission before opening
    await requestPersistentStorage();

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      console.error("IndexedDB error:", event);
      reject("Database failed to open");
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
};

export const saveMediaToDB = async (file: File): Promise<string> => {
  const db = await initDB();
  const id = `media_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    // Check for quota issues
    transaction.onabort = (e) => {
        const error = (e.target as any).error;
        if (error && error.name === 'QuotaExceededError') {
            reject("Storage Full! Browser quota exceeded (50GB limit reached).");
        } else {
            reject("Transaction aborted");
        }
    };

    // Store file as Blob/File object directly
    const request = store.put({ id, file, type: file.type, name: file.name, createdAt: new Date() });

    request.onsuccess = () => resolve(id);
    request.onerror = (e) => {
        console.error("Save Error", e);
        reject("Failed to save media");
    };
  });
};

export const getMediaFromDB = async (id: string): Promise<string | null> => {
  if (!id || !id.startsWith('media_')) return null; // Return null for non-DB IDs

  try {
    const db = await initDB();
    return new Promise((resolve) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(id);

        request.onsuccess = () => {
        const result = request.result;
        if (result && result.file) {
            // Create a temporary URL for the Blob
            const url = URL.createObjectURL(result.file);
            resolve(url);
        } else {
            resolve(null);
        }
        };
        request.onerror = () => resolve(null);
    });
  } catch (error) {
    console.error("Error retrieving media", error);
    return null;
  }
};

export const deleteMediaFromDB = async (id: string): Promise<void> => {
    try {
        const db = await initDB();
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        store.delete(id);
    } catch (e) {
        console.error("Error deleting media", e);
    }
};
