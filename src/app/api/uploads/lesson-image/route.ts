import { authGuard } from "@/utils/authGuard";
import { catchAsync } from "@/utils/handleApi";
import { ApiError } from "@/utils/apiError";
import { sendResponse } from "@/utils/sendResponse";
import { uploadLessonImage } from "@/lib/cloudinary";
import { isAdminRole } from "@/constants/UserRole.constant";

export const runtime = "nodejs";

// SVG is deliberately excluded: it can carry scripts.
const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const maxFileSize = 5 * 1024 * 1024;

export const POST = authGuard(
  catchAsync(async (request: Request) => {
    const user = request.user;
    if (!user || !isAdminRole(user.role)) {
      return ApiError(403, "Admin access is required.");
    }

    const formData = await request.formData();
    const file = formData.get("image");
    if (!(file instanceof File)) return ApiError(400, "Choose an image to upload.");
    if (!allowedTypes.has(file.type)) {
      return ApiError(400, "Use a JPG, PNG, WebP, or GIF image.");
    }
    if (file.size > maxFileSize) {
      return ApiError(400, "The image must be smaller than 5 MB.");
    }

    const uploaded = await uploadLessonImage(file);

    return sendResponse({
      status: 200,
      success: true,
      message: "Image uploaded.",
      data: {
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        width: uploaded.width,
        height: uploaded.height,
      },
    });
  }),
);
