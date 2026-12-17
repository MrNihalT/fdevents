import "server-only";
import sharp from "sharp";

export async function optimiseUpload(file: File): Promise<File> {
  if (file.size > 4 * 1024 * 1024) throw new Error("Photo must be under 4 MB.");
  if (
    !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)
  )
    throw new Error("Choose a JPG, PNG, WEBP or AVIF image.");
  try {
    const image = await sharp(Buffer.from(await file.arrayBuffer()), {
      limitInputPixels: 40_000_000,
    })
      .rotate()
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 5 })
      .toBuffer();
    return new File([new Uint8Array(image)], "event-photo.webp", {
      type: "image/webp",
    });
  } catch {
    throw new Error(
      "This image could not be processed. Please upload a valid JPG, PNG or WEBP photo.",
    );
  }
}
