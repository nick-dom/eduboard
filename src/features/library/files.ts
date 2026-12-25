import type { Material, MaterialKind } from "@/types/material";

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const DOCUMENT_TYPES = new Set([
  "text/plain", "text/markdown", "text/csv", "application/json", "application/rtf",
  "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

function dataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

async function validateImage(file: File) {
  if ((file.type && !IMAGE_TYPES.has(file.type)) || typeof createImageBitmap === "undefined") throw new Error("Formato de imagem não suportado.");
  const bitmap = await createImageBitmap(file);
  bitmap.close();
}

async function validateDocument(file: File, buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  const text = new TextDecoder().decode(bytes.slice(0, 16));
  if (file.type === "application/rtf") {
    if (!text.startsWith("{\\rtf")) throw new Error("Documento RTF inválido.");
  } else if (file.type.includes("wordprocessingml") || file.type.includes("spreadsheetml") || file.type.includes("presentationml")) {
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error("Documento OpenXML inválido.");
  } else if (file.type === "application/msword" || file.type === "application/vnd.ms-excel" || file.type === "application/vnd.ms-powerpoint") {
    if (bytes[0] !== 0xd0 || bytes[1] !== 0xcf) throw new Error("Documento binário inválido.");
  } else if (text.includes("\0")) throw new Error("Documento de texto inválido.");
}

export async function materialFromFile(file: File): Promise<Material> {
  const buffer = await file.arrayBuffer();
  const pdfSignature = new TextDecoder().decode(buffer.slice(0, 5)) === "%PDF-";
  const isPdf = file.type === "application/pdf" || pdfSignature;
  const isImage = !isPdf && (IMAGE_TYPES.has(file.type) || !file.type);
  const isDocument = !isPdf && !isImage && DOCUMENT_TYPES.has(file.type);
  if (!isImage && !isPdf && !isDocument) throw new Error("Tipo de arquivo não suportado.");
  const limit = isDocument ? 5e6 : 10e6;
  if (file.size > limit) throw new Error(`O arquivo passa do limite de ${isDocument ? 5 : 10} MB.`);
  if (isImage) await validateImage(file);
  if (isPdf && !pdfSignature) throw new Error("PDF inválido.");
  if (isDocument) await validateDocument(file, buffer);
  const kind: MaterialKind = isImage ? "image" : isPdf ? "pdf" : "document";
  return {
    id: crypto.randomUUID(), name: file.name || `Material sem nome`, kind,
    mime: isPdf ? "application/pdf" : file.type, size: file.size, dataUrl: await dataUrl(file), favorite: false,
    createdAt: new Date().toISOString(),
  };
}
