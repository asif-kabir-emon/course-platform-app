import { createHash } from "node:crypto";

type CloudinaryUploadResult = {
  secure_url: string;
  public_id: string;
  version: number;
  width: number;
  height: number;
  error?: { message?: string };
};

function getCloudinaryConfig() {
  const rawUrl = process.env.CLOUDINARY_URL;
  if (!rawUrl) throw new Error("CLOUDINARY_URL is not configured.");

  const url = new URL(rawUrl);
  const cloudName = url.hostname;
  const apiKey = decodeURIComponent(url.username);
  const apiSecret = decodeURIComponent(url.password);
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("CLOUDINARY_URL is invalid.");
  }

  const baseFolder = (process.env.CLOUDINARY_BASE_FOLDER || "course-platform")
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9/_-]/g, "-");

  return { cloudName, apiKey, apiSecret, baseFolder };
}

type SignedParams = Record<string, string>;

// Signed upload to Cloudinary's image endpoint. `params` are the upload
// options that must be included in the signature (everything except file,
// api_key and signature).
async function signedImageUpload(
  file: Blob,
  filename: string,
  params: SignedParams,
) {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  const signedParams: SignedParams = {
    ...params,
    timestamp: Math.floor(Date.now() / 1000).toString(),
  };
  const signaturePayload = Object.entries(signedParams)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
  const signature = createHash("sha1")
    .update(`${signaturePayload}${apiSecret}`)
    .digest("hex");

  const formData = new FormData();
  formData.append("file", file, filename);
  formData.append("api_key", apiKey);
  formData.append("signature", signature);
  Object.entries(signedParams).forEach(([key, value]) =>
    formData.append(key, value),
  );

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData },
  );
  const result = (await response.json()) as CloudinaryUploadResult;
  if (!response.ok || !result.secure_url) {
    throw new Error(result.error?.message || "Cloudinary rejected the upload.");
  }

  return result;
}

export async function uploadProfileAvatar(file: File, userId: string) {
  const { baseFolder } = getCloudinaryConfig();
  return signedImageUpload(file, `profile-${userId}.jpg`, {
    folder: `${baseFolder}/profiles/${userId}`,
    invalidate: "true",
    overwrite: "true",
    public_id: `profile-${userId}`,
    unique_filename: "false",
  });
}

// Images embedded in text lessons. Cloudinary assigns a unique public ID, so
// uploads never overwrite each other.
export async function uploadLessonImage(file: File) {
  const { baseFolder } = getCloudinaryConfig();
  return signedImageUpload(file, file.name || "lesson-image", {
    folder: `${baseFolder}/lessons`,
  });
}
