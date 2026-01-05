import { router } from "expo-router";
type Params = Record<string, string | number | boolean | undefined>;

export function go(pathname: string, params?: Params) {
  if (params) router.push({ pathname: pathname as any, params } as any);
  else router.push(pathname as any);
}
export function goReplace(pathname: string, params?: Params) {
  if (params) router.replace({ pathname: pathname as any, params } as any);
  else router.replace(pathname as any);
}
