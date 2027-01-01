// import { v2 as cloudinary } from "cloudinary";
// import { getEnv, isProduction } from "./env";

// export interface SavedImage {
//   url: string;
//   publicId: string;
// }

// export interface ImageStorage {
//   save(buffer: Buffer, extension: string): Promise<SavedImage>;
// }

// function createCloudinaryStorage(env: {
//   CLOUDINARY_CLOUD_NAME: string;
//   CLOUDINARY_API_KEY: string;
//   CLOUDINARY_API_SECRET: string;
// }): ImageStorage {
//   cloudinary.config({
//     cloud_name: env.CLOUDINARY_CLOUD_NAME,
//     api_key: env.CLOUDINARY_API_KEY,
//     api_secret: env.CLOUDINARY_API_SECRET,
//     secure: true,
//   });

//   return {
//     async save(buffer: Buffer, extension: string): Promise<SavedImage> {
//       const mimeType =
//         extension === "png"
//           ? "image/png"
//           : extension === "webp"
//             ? "image/webp"
//             : "image/jpeg";

//       const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;

//       const result = await cloudinary.uploader.upload(dataUri, {
//         folder: "watch-store/products",
//         resource_type: "image",
//       });

//       return {
//         url: result.secure_url,
//         publicId: result.public_id,
//       };
//     },
//   };
// }

// export async function getImageStorage(): Promise<ImageStorage> {
//   const env = getEnv();
//   const hasCloudinary =
//     !!env.CLOUDINARY_CLOUD_NAME &&
//     !!env.CLOUDINARY_API_KEY &&
//     !!env.CLOUDINARY_API_SECRET;

//   if (hasCloudinary) {
//     return createCloudinaryStorage({
//       CLOUDINARY_CLOUD_NAME: env.CLOUDINARY_CLOUD_NAME!,
//       CLOUDINARY_API_KEY: env.CLOUDINARY_API_KEY!,
//       CLOUDINARY_API_SECRET: env.CLOUDINARY_API_SECRET!,
//     });
//   }

//   if (isProduction()) {
//     throw new Error(
//       "Image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
//     );
//   }

//   const { localImageStorage } = await import("./dev/localImageStorage");
//   return localImageStorage;
// }

import { v2 as cloudinary } from "cloudinary";
import { getEnv, isProduction } from "./env";

export interface SavedImage {
  url: string;
  publicId: string;
}

export interface ImageStorage {
  save(buffer: Buffer, extension: string): Promise<SavedImage>;
}

export async function getImageStorage(): Promise<ImageStorage> {
  const env = getEnv();
  const hasCloudinary =
    !!env.CLOUDINARY_CLOUD_NAME &&
    !!env.CLOUDINARY_API_KEY &&
    !!env.CLOUDINARY_API_SECRET;

  if (hasCloudinary) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME!,
      api_key: env.CLOUDINARY_API_KEY!,
      api_secret: env.CLOUDINARY_API_SECRET!,
      secure: true,
    });

    return {
      async save(buffer, extension) {
        const mime =
          extension === "png"
            ? "image/png"
            : extension === "webp"
              ? "image/webp"
              : "image/jpeg";
        const res = await cloudinary.uploader.upload(
          `data:${mime};base64,${buffer.toString("base64")}`,
          { folder: "watch-store/products", resource_type: "image" },
        );
        return { url: res.secure_url, publicId: res.public_id };
      },
    };
  }

  if (isProduction()) {
    throw new Error(
      "Image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
    );
  }

  const { localImageStorage } = await import("./dev/localImageStorage");
  return localImageStorage;
}