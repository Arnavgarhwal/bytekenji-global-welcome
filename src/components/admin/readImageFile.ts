const MAX_BYTES = 200 * 1024;

/** Reads a small PNG or JPEG as a data address that can be placed in a document. */
export const readImageFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    if (!["image/png", "image/jpeg"].includes(file.type)) return reject(new Error("Choose a PNG or JPEG image."));
    if (file.size > MAX_BYTES) return reject(new Error("The image must be under 200 KB."));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
