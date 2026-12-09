import { getDownloadURL, ref, uploadBytesResumable } from "firebase/storage";
import { getFirebaseStorage } from "./firebase";

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Compresses large photos client-side before upload so even slow phones upload fast.
 */
export async function compressImageFile(file: File): Promise<Blob> {
  if (file.type === "image/gif" || file.size <= 350 * 1024) {
    return file;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const maxDim = 1440;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    return await new Promise<Blob>((resolve) => {
      canvas.toBlob(
        (blob) => resolve(blob || file),
        "image/jpeg",
        0.82
      );
    });
  } catch {
    return file;
  }
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read file"));
    };
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(blob);
  });
}

export async function uploadChatMedia({
  roomId,
  file,
  fileName,
  mimeType,
  isCloud,
  onProgress,
}: {
  roomId: string;
  file: Blob;
  fileName: string;
  mimeType: string;
  isCloud: boolean;
  onProgress?: (pct: number) => void;
}): Promise<{ url: string; size: number; mime: string }> {
  // Local / Offline mode: store small files as data URLs or object URLs
  if (!isCloud) {
    onProgress?.(60);
    if (file.size <= 1.5 * 1024 * 1024) {
      const dataUrl = await blobToDataUrl(file);
      onProgress?.(100);
      return { url: dataUrl, size: file.size, mime: mimeType };
    }
    const objectUrl = URL.createObjectURL(file);
    onProgress?.(100);
    return { url: objectUrl, size: file.size, mime: mimeType };
  }

  const storage = getFirebaseStorage();
  if (!storage) {
    throw new Error(
      "Firebase Storage is not initialized. Check your Firebase config."
    );
  }

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `rooms/${roomId}/media/${Date.now()}-${safeName}`;
  const storageRef = ref(storage, path);

  return new Promise((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: mimeType || "application/octet-stream",
    });

    task.on(
      "state_changed",
      (snap) => {
        if (snap.totalBytes > 0) {
          const pct = Math.round(
            (snap.bytesTransferred / snap.totalBytes) * 100
          );
          onProgress?.(pct);
        }
      },
      (err) => {
        const msg =
          err.code === "storage/unauthorized"
            ? "Firebase Storage permission denied. Enable Firebase Storage & publish storage.rules."
            : err.message || "Media upload failed. Check Firebase Storage setup.";
        reject(new Error(msg));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve({ url, size: file.size, mime: mimeType });
        } catch (err) {
          reject(
            err instanceof Error
              ? err
              : new Error("Failed to get uploaded media URL.")
          );
        }
      }
    );
  });
}
