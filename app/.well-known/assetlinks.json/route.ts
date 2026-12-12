import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SHA256_FINGERPRINT = /^(?:[A-Fa-f0-9]{2}:){31}[A-Fa-f0-9]{2}$/;

export async function GET() {
  const packageName = process.env.NEXO_ANDROID_PACKAGE_NAME?.trim();
  const fingerprints = (process.env.NEXO_ANDROID_SHA256_CERT_FINGERPRINTS ?? "")
    .split(",")
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean);

  if (
    !packageName ||
    !/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+$/.test(packageName) ||
    fingerprints.length === 0 ||
    fingerprints.some((fingerprint) => !SHA256_FINGERPRINT.test(fingerprint))
  ) {
    return NextResponse.json(
      {
        error: "assetlinks_not_configured",
        message:
          "A associação Android ainda não foi configurada com o certificado real de assinatura.",
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }

  return NextResponse.json(
    [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: packageName,
          sha256_cert_fingerprints: fingerprints,
        },
      },
    ],
    {
      headers: {
        "Cache-Control": "public, max-age=300, stale-while-revalidate=60",
      },
    },
  );
}
