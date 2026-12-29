import { API_URL } from "@/lib/api";
import { authClient } from "@/app/lib/auth-client";

export async function uploadImageToImgbb(file: File): Promise<string> {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error("You must be signed in to upload an image.");
  }

  const form = new FormData();
  form.append("image", file);

  const response = await fetch(`${API_URL}/api/uploads/image`, {
    method: "POST",
    headers: { Authorization: `Bearer ${data.token}` },
    body: form,
  });

  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success || !json?.data?.url) {
    throw new Error(json?.error?.message || "Image upload failed.");
  }
  return json.data.url as string;
}
