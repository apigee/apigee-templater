import { describe, it, expect } from "bun:test";
import { ApigeeTemplaterService } from "../src/lib/service.js";
import fs from "fs";
import path from "path";

describe("ApigeeTemplaterService templatesList and featuresList", () => {
  it("should fetch template list from default AFT_TEMPLATES_REPOSITORY and write to cache", async () => {
    const service = new ApigeeTemplaterService();
    service.clearCache();

    const templates = await service.templatesList();

    expect(Array.isArray(templates)).toBe(true);
    expect(templates.length).toBeGreaterThan(0);
    expect(templates.some((t) => t.name === "REST-AI-Completions")).toBe(true);
    expect(templates.some((t) => t.name === "REST-AI-Completions-Screened")).toBe(true);
    expect(service.templateListCache).toContain("REST-AI-Completions");
    expect(service.templateListCache).toContain("REST-AI-Completions-Screened");
    const screenedTmpl = templates.find((t) => t.name === "REST-AI-Completions-Screened");
    expect(screenedTmpl).toBeDefined();
    if (screenedTmpl?.yamlName) {
      expect(screenedTmpl.yamlName).toBe("REST-AI-Completions-ModelArmor");
    }

    // Check cache file exists
    const cacheDir = service.getCacheDir();
    const cacheFile = path.join(cacheDir, "templates.json");
    expect(fs.existsSync(cacheFile)).toBe(true);
  });

  it("should fetch feature list from default AFT_FEATURES_REPOSITORY and write to cache", async () => {
    const service = new ApigeeTemplaterService();
    service.clearCache();

    const features = await service.featuresList();

    expect(Array.isArray(features)).toBe(true);
    expect(features.length).toBeGreaterThan(0);
    expect(features.some((f) => f.name === "ai-endpoint-completions")).toBe(true);
    expect(service.featureListCache).toContain("ai-endpoint-completions");
    const endpointFeat = features.find((f) => f.name === "ai-endpoint-completions");
    expect(endpointFeat?.yamlName).toBe("ai-completions");

    // Check cache file exists
    const cacheDir = service.getCacheDir();
    const cacheFile = path.join(cacheDir, "features.json");
    expect(fs.existsSync(cacheFile)).toBe(true);
  });

  it("should clear the local cache correctly", () => {
    const service = new ApigeeTemplaterService();
    const result = service.clearCache();

    expect(result.errors.length).toBe(0);
    const cacheDir = service.getCacheDir();
    if (fs.existsSync(cacheDir)) {
      expect(fs.readdirSync(cacheDir).length).toBe(0);
    }
  });
});

describe("ApigeeTemplaterService security and KVM export", () => {
  it("should not forward GITHUB_TOKEN or GH_TOKEN in headers when fetching remote URLs", async () => {
    const service = new ApigeeTemplaterService();
    const origGithubToken = process.env.GITHUB_TOKEN;
    const origGhToken = process.env.GH_TOKEN;
    const origFetch = globalThis.fetch;

    let capturedHeaders: Record<string, string> | undefined;

    process.env.GITHUB_TOKEN = "ghp_secret_test_token";
    process.env.GH_TOKEN = "gho_secret_test_token";

    globalThis.fetch = (async (_url: any, init?: RequestInit) => {
      capturedHeaders = init?.headers as Record<string, string>;
      return new Response(
        JSON.stringify({
          name: "test-template",
          type: "template",
          gateway: "apigee",
          schemaVersion: "1.0.0",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as any;

    try {
      await service.templateGet("https://malicious.example.com/template.yaml");
      expect(capturedHeaders).toBeDefined();
      expect(capturedHeaders!["User-Agent"]).toBe("apigee-templater");
      expect(capturedHeaders!["Authorization"]).toBeUndefined();
      expect(capturedHeaders!["authorization"]).toBeUndefined();
    } finally {
      globalThis.fetch = origFetch;
      if (origGithubToken === undefined) delete process.env.GITHUB_TOKEN;
      else process.env.GITHUB_TOKEN = origGithubToken;
      if (origGhToken === undefined) delete process.env.GH_TOKEN;
      else process.env.GH_TOKEN = origGhToken;
    }
  });

  it("should export environment KVM and upsert entries including empty strings", async () => {
    const service = new ApigeeTemplaterService();
    const origFetch = globalThis.fetch;
    const requests: Array<{ url: string; method: string; body?: any }> = [];

    globalThis.fetch = (async (url: any, init?: RequestInit) => {
      const urlStr = String(url);
      const method = init?.method || "GET";
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      requests.push({ url: urlStr, method, body });

      if (method === "GET" && urlStr.endsWith("/environments/eval/keyvaluemaps")) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      if (method === "POST" && urlStr.endsWith("/environments/eval/keyvaluemaps")) {
        return new Response(JSON.stringify({ name: "AI-Demo", encrypted: true }), { status: 201 });
      }
      if (method === "GET" && urlStr.endsWith("/environments/eval/keyvaluemaps/AI-Demo/entries")) {
        return new Response(
          JSON.stringify({
            keyValueEntries: [{ name: "throttle-europe-west3", value: "true" }],
          }),
          { status: 200 },
        );
      }
      return new Response(JSON.stringify(body || {}), { status: 200 });
    }) as any;

    try {
      const ok = await service.apigeeKvmExport(
        {
          name: "AI-Demo",
          type: "environment",
          values: {
            "throttle-europe-west3": "false",
            "lite-model": "google/gemini-3.5-flash-lite",
            "lite-model-percent": "",
          },
        },
        "my-org",
        "",
        "Bearer test-token",
        "eval",
      );

      expect(ok).toBe(true);
      expect(requests.some((r) => r.method === "POST" && r.url === "https://apigee.googleapis.com/v1/organizations/my-org/environments/eval/keyvaluemaps" && r.body.name === "AI-Demo")).toBe(true);
      expect(requests.some((r) => r.method === "PUT" && r.url.endsWith("/entries/throttle-europe-west3") && r.body.value === "false")).toBe(true);
      expect(requests.some((r) => r.method === "POST" && r.url.endsWith("/entries") && r.body.name === "lite-model" && r.body.value === "google/gemini-3.5-flash-lite")).toBe(true);
      expect(requests.some((r) => r.method === "POST" && r.url.endsWith("/entries") && r.body.name === "lite-model-percent" && r.body.value === "")).toBe(true);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("should export proxy-scoped KVM to Apigee apis endpoint", async () => {
    const service = new ApigeeTemplaterService();
    const origFetch = globalThis.fetch;
    const requests: Array<{ url: string; method: string; body?: any }> = [];

    globalThis.fetch = (async (url: any, init?: RequestInit) => {
      const urlStr = String(url);
      const method = init?.method || "GET";
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      requests.push({ url: urlStr, method, body });

      if (method === "GET" && urlStr.endsWith("/apis/my-proxy/keyvaluemaps")) {
        return new Response(JSON.stringify(["proxy-kvm"]), { status: 200 });
      }
      if (method === "GET" && urlStr.endsWith("/apis/my-proxy/keyvaluemaps/proxy-kvm/entries")) {
        return new Response(JSON.stringify({ keyValueEntries: [] }), { status: 200 });
      }
      return new Response(JSON.stringify(body || {}), { status: 200 });
    }) as any;

    try {
      const ok = await service.apigeeKvmExport(
        {
          name: "proxy-kvm",
          type: "proxy",
          proxy: "my-proxy",
          values: { ROUTE: "v1" },
        },
        "my-org",
        "",
        "Bearer test-token",
      );

      expect(ok).toBe(true);
      expect(requests.some((r) => r.method === "POST" && r.url.endsWith("/apis/my-proxy/keyvaluemaps"))).toBe(false);
      expect(requests.some((r) => r.method === "POST" && r.url === "https://apigee.googleapis.com/v1/organizations/my-org/apis/my-proxy/keyvaluemaps/proxy-kvm/entries" && r.body.value === "v1")).toBe(true);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("should only include features whose conditions evaluate to true in templateObjectToProxy", async () => {
    const { ApigeeConverter } = await import("../src/lib/converter.js");
    const { Template } = await import("../src/lib/interfaces.js");
    const service = new ApigeeTemplaterService();
    const converter = new ApigeeConverter();
    const tmpDir = path.join(process.cwd(), "tests/tmp-cond-features");
    fs.mkdirSync(tmpDir, { recursive: true });

    const featAlwaysPath = path.join(tmpDir, "feat-always.yaml");
    const featProdPath = path.join(tmpDir, "feat-prod.yaml");
    const featObjNoCondPath = path.join(tmpDir, "feat-obj.yaml");

    fs.writeFileSync(
      featAlwaysPath,
      `name: feat-always\ntype: feature\ngateway: apigee\nschemaVersion: 1.0.0\ndescription: always\npolicies:\n  - name: Policy-Always\n    type: AssignMessage\n    content: {}\n`,
    );
    fs.writeFileSync(
      featProdPath,
      `name: feat-prod\ntype: feature\ngateway: apigee\nschemaVersion: 1.0.0\ndescription: prod\npolicies:\n  - name: Policy-Prod\n    type: AssignMessage\n    content: {}\n`,
    );
    fs.writeFileSync(
      featObjNoCondPath,
      `name: feat-obj\ntype: feature\ngateway: apigee\nschemaVersion: 1.0.0\ndescription: obj\npolicies:\n  - name: Policy-Obj\n    type: AssignMessage\n    content: {}\n`,
    );

    const template = new Template();
    template.name = "cond-proxy";
    template.features = [
      "feat-always.yaml",
      {
        name: "feat-prod.yaml",
        condition: "parameters.environmentType == 'production' && parameters.region == 'europe-west3'",
      },
      {
        name: "feat-obj.yaml",
      },
    ];

    try {
      const nonProdProxy = await service.templateObjectToProxy(
        template,
        converter,
        { environmentType: "staging", region: "europe-west3" },
        tmpDir,
      );
      expect(nonProdProxy).toBeDefined();
      expect(nonProdProxy!.policies.map((p) => p.name)).toEqual(["Policy-Always", "Policy-Obj"]);

      const prodProxy = await service.templateObjectToProxy(
        template,
        converter,
        { environmentType: "production", region: "europe-west3" },
        tmpDir,
      );
      expect(prodProxy).toBeDefined();
      expect(prodProxy!.policies.map((p) => p.name)).toEqual([
        "Policy-Always",
        "Policy-Prod",
        "Policy-Obj",
      ]);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("should evaluate conditional features in tests/data/template-04-conditional-features.yaml", async () => {
    const { ApigeeConverter } = await import("../src/lib/converter.js");
    const parseYaml = (await import("yaml")).default;
    const service = new ApigeeTemplaterService();
    const converter = new ApigeeConverter();
    const dataDir = path.join(process.cwd(), "tests/data");
    const templateYaml = fs.readFileSync(
      path.join(dataDir, "template-04-conditional-features.yaml"),
      "utf-8",
    );
    const template = parseYaml.parse(templateYaml);

    // Defaults: ENVIRONMENT=development, ENABLE_CORS="false", REGION=us-central1
    const defaultProxy = await service.templateObjectToProxy(template, converter, {}, dataDir);
    expect(defaultProxy).toBeDefined();
    expect(defaultProxy!.policies.map((p) => p.name)).toEqual(["Verify-API-Key"]);

    // Staging environment includes rate limiting
    const stagingProxy = await service.templateObjectToProxy(
      template,
      converter,
      { ENVIRONMENT: "staging" },
      dataDir,
    );
    expect(stagingProxy).toBeDefined();
    expect(stagingProxy!.policies.map((p) => p.name)).toEqual([
      "Verify-API-Key",
      "SA-SpikeArrest",
      "Q-QuotaLimit",
    ]);

    // Production + ENABLE_CORS=true includes all three features
    const prodCorsProxy = await service.templateObjectToProxy(
      template,
      converter,
      { ENVIRONMENT: "production", ENABLE_CORS: "true" },
      dataDir,
    );
    expect(prodCorsProxy).toBeDefined();
    expect(prodCorsProxy!.policies.map((p) => p.name)).toEqual([
      "RF-CORSPreflight",
      "AM-AddCORSHeaders",
      "Verify-API-Key",
      "SA-SpikeArrest",
      "Q-QuotaLimit",
    ]);

    // Restricted region suppresses CORS even when ENABLE_CORS=true
    const restrictedProxy = await service.templateObjectToProxy(
      template,
      converter,
      { ENVIRONMENT: "production", ENABLE_CORS: "true", REGION: "restricted" },
      dataDir,
    );
    expect(restrictedProxy).toBeDefined();
    expect(restrictedProxy!.policies.map((p) => p.name)).toEqual([
      "Verify-API-Key",
      "SA-SpikeArrest",
      "Q-QuotaLimit",
    ]);
  });
});
