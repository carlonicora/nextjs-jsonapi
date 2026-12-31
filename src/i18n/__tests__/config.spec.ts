import { afterEach, describe, expect, it, vi } from "vitest";
import {
  configureI18n,
  getI18nDefaultLocale,
  getI18nServerLocale,
  getI18nSupportedLocales,
  useI18nPathname,
  type I18nConfig,
} from "../config";

function config(getLocale: I18nConfig["getLocale"]): I18nConfig {
  return {
    useRouter: vi.fn(),
    useTranslations: vi.fn(),
    Link: vi.fn() as unknown as I18nConfig["Link"],
    usePathname: vi.fn(),
    getLocale,
  };
}

describe("getI18nServerLocale", () => {
  afterEach(() => {
    configureI18n(null as unknown as I18nConfig);
  });

  it("returns the locale from the configured getLocale", async () => {
    configureI18n(config(async () => "it"));
    await expect(getI18nServerLocale()).resolves.toBe("it");
  });

  it("throws when i18n is not configured", async () => {
    await expect(getI18nServerLocale()).rejects.toThrow(/configureI18n/);
  });
});

describe("useI18nPathname", () => {
  afterEach(() => {
    configureI18n(null as unknown as I18nConfig);
  });

  it("returns the pathname from the configured usePathname", () => {
    configureI18n({ ...config(async () => "en"), usePathname: () => "/accounts/a1" });
    expect(useI18nPathname()).toBe("/accounts/a1");
  });

  it("throws when i18n is not configured", () => {
    expect(() => useI18nPathname()).toThrow(/configureI18n/);
  });
});

describe("getI18nSupportedLocales", () => {
  afterEach(() => {
    configureI18n(null as unknown as I18nConfig);
  });

  it('returns ["en"] when i18n is not configured', () => {
    expect(getI18nSupportedLocales()).toEqual(["en"]);
  });

  it('returns ["en"] when supportedLocales is not set', () => {
    configureI18n(config(async () => "en"));
    expect(getI18nSupportedLocales()).toEqual(["en"]);
  });

  it("returns the configured supported locales", () => {
    configureI18n({ ...config(async () => "en"), supportedLocales: ["en", "it"] });
    expect(getI18nSupportedLocales()).toEqual(["en", "it"]);
  });
});

describe("getI18nDefaultLocale", () => {
  afterEach(() => {
    configureI18n(null as unknown as I18nConfig);
  });

  it('returns "en" when i18n is not configured', () => {
    expect(getI18nDefaultLocale()).toBe("en");
  });

  it("returns the first configured supported locale", () => {
    configureI18n({ ...config(async () => "en"), supportedLocales: ["it", "en"] });
    expect(getI18nDefaultLocale()).toBe("it");
  });
});
