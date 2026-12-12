import { expect, test } from "@playwright/test";

test("PWA: manifesto, service worker e ícones são públicos e válidos", async ({ request }) => {
  const manifestResponse = await request.get("/manifest.webmanifest");
  expect(manifestResponse.status()).toBe(200);
  const manifest = await manifestResponse.json();
  expect(manifest.name).toContain("NEXO");
  expect(manifest.display).toBe("standalone");
  expect(manifest.start_url).toBe("/");
  expect(manifest.icons).toEqual(expect.arrayContaining([
    expect.objectContaining({ src: "/icons/nexo-192.png", sizes: "192x192" }),
    expect.objectContaining({ src: "/icons/nexo-512.png", sizes: "512x512" }),
  ]));

  for (const icon of manifest.icons) {
    const response = await request.get(icon.src);
    expect(response.status(), icon.src).toBe(200);
    const bytes = await response.body();
    expect(bytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }

  const serviceWorker = await request.get("/sw.js");
  expect(serviceWorker.status()).toBe(200);
  expect(serviceWorker.headers()["content-type"]).toContain("javascript");
  expect(await serviceWorker.text()).toContain("nexo-shell-v1");
});

test("PWA: páginas públicas de privacidade, termos, exclusão e offline não exigem sessão", async ({ page }) => {
  await page.route("**/api/auth", async (route) => {
    await route.fulfill({ json: { session: null } });
  });

  const routes = [
    ["/privacidade", "Política de Privacidade"],
    ["/termos", "Termos de Uso"],
    ["/excluir-conta", "Excluir conta e dados"],
    ["/offline", "Você está sem conexão"],
  ] as const;

  for (const [path, heading] of routes) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
});

test("PWA: exclusão exige confirmação do e-mail e limpa dados locais após sucesso", async ({ page }) => {
  const email = "tester@nexo.example";
  let deletionBody: Record<string, unknown> | null = null;

  await page.addInitScript(() => {
    localStorage.setItem("nexo_profile", JSON.stringify({ fullName: "Conta de teste" }));
    localStorage.setItem("nexo-theme", "dark");
  });
  await page.route("**/api/auth", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({ json: { session: { user: { id: "test-user", email }, expires_at: Math.floor(Date.now() / 1000) + 3600 } } });
    } else {
      await route.fulfill({ json: { ok: true } });
    }
  });
  await page.route("**/api/account/delete", async (route) => {
    deletionBody = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({ json: { ok: true } });
  });

  await page.goto("/excluir-conta");
  await expect(page.getByText(email)).toBeVisible();
  const submit = page.getByRole("button", { name: "Excluir permanentemente" });
  await expect(submit).toBeDisabled();
  await page.getByLabel("Digite o e-mail da conta para confirmar").fill(email);
  await expect(submit).toBeEnabled();
  await submit.click();

  await expect(page).toHaveURL(/conta=excluida/);
  expect(deletionBody).toEqual({ confirmationEmail: email });
  const localKeys = await page.evaluate(() => Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index)));
  expect(localKeys).not.toContain("nexo_profile");
  expect(localKeys).not.toContain("nexo-theme");
});

test("Android TWA: assetlinks não publica certificado fictício e valida a configuração", async ({ request }) => {
  const response = await request.get("/.well-known/assetlinks.json");
  const payload = await response.json();

  if (response.status() === 503) {
    expect(payload.error).toBe("assetlinks_not_configured");
    expect(JSON.stringify(payload)).not.toMatch(/SUBSTITUIR|EXEMPLO|000000/);
    return;
  }

  expect(response.status()).toBe(200);
  expect(payload).toHaveLength(1);
  expect(payload[0].relation).toContain("delegate_permission/common.handle_all_urls");
  expect(payload[0].target.namespace).toBe("android_app");
  expect(payload[0].target.package_name).toMatch(/^[a-zA-Z][a-zA-Z0-9_]*(\\.[a-zA-Z][a-zA-Z0-9_]*)+$/);
  expect(payload[0].target.sha256_cert_fingerprints.length).toBeGreaterThan(0);
  for (const fingerprint of payload[0].target.sha256_cert_fingerprints) {
    expect(fingerprint).toMatch(/^(?:[A-F0-9]{2}:){31}[A-F0-9]{2}$/);
  }
});
