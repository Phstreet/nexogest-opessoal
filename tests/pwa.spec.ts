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
