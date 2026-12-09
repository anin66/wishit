export const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || "qoeas1ao";

export const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim() || "wishit_chat";

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Compresses large photos client-side before upload so even slow phones upload fast
 * and save Cloudinary credits.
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

function uploadToCloudinary({
  file,
  fileName,
  kind,
  onProgress,
}: {
  file: Blob;
  fileName: string;
  kind: "image" | "video" | "audio" | "document";
  onProgress?: (pct: number) => void;
}): Promise<{ url: string; size: number }> {
  return new Promise((resolve, reject) => {
    const resourceType = kind === "document" ? "raw" : "auto";
    const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`;
    const formData = new FormData();
    formData.append("file", file, fileName);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint, true);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        const pct = Math.round((ev.loaded / ev.total) * 100);
        onProgress?.(pct);
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText) as {
          secure_url?: string;
          bytes?: number;
          error?: { message?: string };
        };
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) {
          onProgress?.(100);
          resolve({
            url: data.secure_url,
            size: data.bytes || file.size,
          });
          return;
        }
        reject(
          new Error(
            data.error?.message ||
              `Cloudinary upload failed (${xhr.status}). Verify preset "${CLOUDINARY_UPLOAD_PRESET}" is Unsigned.`
          )
        );
      } catch {
        reject(new Error(`Cloudinary upload failed (${xhr.status}).`));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error uploading media to Cloudinary."));
    };

    xhr.send(formData);
  });
}

export async function uploadChatMedia({
  file,
  fileName,
  mimeType,
  kind,
  isCloud,
  onProgress,
}: {
  roomId: string;
  file: Blob;
  fileName: string;
  mimeType: string;
  kind: "image" | "video" | "audio" | "document";
  isCloud: boolean;
  onProgress?: (pct: number) => void;
}): Promise<{ url: string; size: number; mime: string }> {
  // Local / Offline mode: store small files locally without needing internet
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

  const res = await uploadToCloudinary({ file, fileName, kind, onProgress });
  return {
    url: res.url,
    size: res.size,
    mime: mimeType,
  };
}
