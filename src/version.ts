// Browser-compatible version - removed node:module dependency

declare const __OPENCLAW_VERSION__: string | undefined;
const CORE_PACKAGE_NAME = "openclaw";

export function readVersionFromPackageJsonForModuleUrl(moduleUrl: string): string | null {
  // Browser build: return null, rely on injected version
  return null;
}

export function readVersionFromBuildInfoForModuleUrl(moduleUrl: string): string | null {
  // Browser build: return null, rely on injected version
  return null;
}

export function resolveVersionFromModuleUrl(moduleUrl: string): string | null {
  return null;
}

function firstNonEmpty(...values: Array<string | undefined>): string | undefined {
  for (const value of values) {
    const trimmed = value?.trim();
    if (trimmed) {
      return trimmed;
    }
  }
  return undefined;
}

export function resolveBinaryVersion(params: {
  moduleUrl: string;
  injectedVersion?: string;
  bundledVersion?: string;
  fallback?: string;
}): string {
  return (
    firstNonEmpty(params.injectedVersion) ||
    firstNonEmpty(params.bundledVersion) ||
    params.fallback ||
    "0.0.0"
  );
}

export type RuntimeVersionEnv = {
  [key: string]: string | undefined;
};

export const RUNTIME_SERVICE_VERSION_FALLBACK = "unknown";
type RuntimeVersionPreference = "env-first" | "runtime-first";

export function resolveUsableRuntimeVersion(version: string | undefined): string | undefined {
  const trimmed = version?.trim();
  if (!trimmed || trimmed === "0.0.0") {
    return undefined;
  }
  return trimmed;
}

function resolveVersionFromRuntimeSources(params: {
  env: RuntimeVersionEnv;
  runtimeVersion: string | undefined;
  fallback: string;
  preference: RuntimeVersionPreference;
}): string {
  const preferredCandidates =
    params.preference === "env-first"
      ? [params.env["OPENCLAW_VERSION"], params.runtimeVersion]
      : [params.runtimeVersion, params.env["OPENCLAW_VERSION"]];
  return (
    firstNonEmpty(
      ...preferredCandidates,
      params.env["OPENCLAW_SERVICE_VERSION"],
      params.env["npm_package_version"],
    ) ?? params.fallback
  );
}

export function resolveRuntimeServiceVersion(
  env: RuntimeVersionEnv = typeof process !== 'undefined' ? (process.env as RuntimeVersionEnv) : {},
  fallback = RUNTIME_SERVICE_VERSION_FALLBACK,
): string {
  return resolveVersionFromRuntimeSources({
    env,
    runtimeVersion: resolveUsableRuntimeVersion(VERSION),
    fallback,
    preference: "env-first",
  });
}

export function resolveCompatibilityHostVersion(
  env: RuntimeVersionEnv = typeof process !== 'undefined' ? (process.env as RuntimeVersionEnv) : {},
  fallback = RUNTIME_SERVICE_VERSION_FALLBACK,
): string {
  const isProcessEnv = typeof process !== 'undefined' && env === (process.env as RuntimeVersionEnv);
  return resolveVersionFromRuntimeSources({
    env,
    runtimeVersion: resolveUsableRuntimeVersion(VERSION),
    fallback,
    preference: isProcessEnv ? "runtime-first" : "env-first",
  });
}

// Single source of truth for the current OpenClaw version.
export const VERSION = resolveBinaryVersion({
  moduleUrl: typeof import.meta !== 'undefined' ? import.meta.url : '',
  injectedVersion: typeof __OPENCLAW_VERSION__ === "string" ? __OPENCLAW_VERSION__ : undefined,
  bundledVersion: typeof process !== 'undefined' ? process.env?.OPENCLAW_BUNDLED_VERSION : undefined,
});
