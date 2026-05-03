import { createAuthClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";

const getAuthBaseUrl = () => {
  if (typeof window !== "undefined") {
    return "/api/auth";
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
  const backendBase = apiUrl.replace(/\/api\/?$/, "");
  return new URL("/api/auth", backendBase).toString();
};

export const authClient = createAuthClient({
  baseURL: getAuthBaseUrl(),
  plugins: [
    inferAdditionalFields(),
  ],
});