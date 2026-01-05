import { useEffect } from "react";
import { router, useSegments, useRootNavigationState } from "expo-router";
import { useAuth } from "./auth";

// halaman publik (boleh tanpa login)
const PUBLIC = new Set(["/", "/login", "/register"]);

export default function RouteGuard() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const root = useRootNavigationState();

  useEffect(() => {
    if (!root?.key || loading) return;
    const path = "/" + segments.join("/");
    const isPublic = PUBLIC.has(path);

    if (!user && !isPublic) router.replace("/login" as any);
    if (user && isPublic) router.replace("/dashboard" as any);
  }, [segments, root?.key, user, loading]);

  return null;
}
