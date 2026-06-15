import { Hono } from "hono";
import { requireAuth, type AuthVariables } from "../middlewares/auth";

const router = new Hono<{ Variables: AuthVariables }>();

router.use("/upload/*", requireAuth);

const CLOUDINARY_CLOUD = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUDINARY_SECRET = process.env.CLOUDINARY_API_SECRET;

router.post("/upload/image", async (c) => {
  if (!CLOUDINARY_CLOUD || !CLOUDINARY_KEY || !CLOUDINARY_SECRET) {
    return c.json({ error: "Image upload is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET." }, 503);
  }

  const formData = await c.req.formData().catch(() => null);
  if (!formData) return c.json({ error: "Invalid form data" }, 400);

  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return c.json({ error: "No file provided. Send multipart/form-data with field 'file'." }, 400);
  }

  const folder = (formData.get("folder") as string | null) ?? "cars";

  // Sign the upload request
  const timestamp = Math.floor(Date.now() / 1000);
  const toSign = `folder=${folder}&timestamp=${timestamp}${CLOUDINARY_SECRET}`;
  const signature = await sha1Hex(toSign);

  const upload = new FormData();
  upload.append("file", file);
  upload.append("timestamp", String(timestamp));
  upload.append("api_key", CLOUDINARY_KEY);
  upload.append("signature", signature);
  upload.append("folder", folder);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`, {
    method: "POST",
    body: upload,
  });

  const data = await res.json() as any;
  if (!res.ok) {
    return c.json({ error: data.error?.message ?? "Upload failed" }, 502);
  }

  return c.json({ url: data.secure_url, publicId: data.public_id });
});

async function sha1Hex(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-1", msgBuffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default router;
