import { describe, expect, it } from "vitest";
import fr from "@/i18n/locales/fr.json";
import en from "@/i18n/locales/en.json";
import {
  defaultSetting,
  isSettingKey,
  isUnavailableOption,
  parseSettingValue,
  PLATFORM_SETTINGS,
  resolveSetting,
  SETTING_GROUPS,
  SETTING_KEYS,
} from "@/lib/platform-settings";

describe("the registry", () => {
  it("ships the four settings Phase V starts with, at the owner's values", () => {
    expect(defaultSetting("rfq.window_hours")).toBe(72);
    expect(defaultSetting("rfq.target_offers")).toBe(5);
    expect(defaultSetting("pack.release_mode")).toBe("manual");
    // The commission starts as it was: one rate on the goods (2026-12-28).
    expect(defaultSetting("fee.method")).toBe("whole");
    expect(defaultSetting("fee.base")).toBe("goods");
  });

  it("gives every key a default that its own rules accept", () => {
    for (const key of SETTING_KEYS) {
      expect(parseSettingValue(key, defaultSetting(key)), key).toEqual({
        ok: true,
        value: defaultSetting(key),
      });
    }
  });

  it("puts every key in a known group", () => {
    for (const key of SETTING_KEYS) {
      expect(SETTING_GROUPS, key).toContain(PLATFORM_SETTINGS[key].group);
    }
  });

  it("knows its own keys and nothing else", () => {
    expect(isSettingKey("rfq.window_hours")).toBe(true);
    expect(isSettingKey("rfq.window_minutes")).toBe(false);
    // Inherited names must not pass for settings.
    expect(isSettingKey("constructor")).toBe(false);
    expect(isSettingKey("toString")).toBe(false);
  });
});

describe("storing a value", () => {
  it("accepts an integer inside the range", () => {
    expect(parseSettingValue("rfq.window_hours", 48)).toEqual({ ok: true, value: 48 });
    expect(parseSettingValue("rfq.target_offers", 3)).toEqual({ ok: true, value: 3 });
  });

  it("refuses what is out of range, fractional, or the wrong type", () => {
    expect(parseSettingValue("rfq.window_hours", 0).ok).toBe(false);
    expect(parseSettingValue("rfq.window_hours", 721).ok).toBe(false);
    expect(parseSettingValue("rfq.window_hours", 1.5).ok).toBe(false);
    expect(parseSettingValue("rfq.window_hours", "72").ok).toBe(false);
    expect(parseSettingValue("rfq.target_offers", 21).ok).toBe(false);
    expect(parseSettingValue("pack.release_mode", 1).ok).toBe(false);
    expect(parseSettingValue("pack.release_mode", "weekly").ok).toBe(false);
  });

  // `automatic` was refused on write until something released a pack that
  // way (Phase V · V14). It is selectable now — and still not the default:
  // shipping the code must switch nothing on.
  it("accepts both release modes, and defaults to a person", () => {
    expect(parseSettingValue("pack.release_mode", "manual")).toEqual({ ok: true, value: "manual" });
    expect(parseSettingValue("pack.release_mode", "automatic")).toEqual({
      ok: true,
      value: "automatic",
    });
    expect(defaultSetting("pack.release_mode")).toBe("manual");
  });

  // The mechanism stays for the next option that exists before its reader.
  it("still knows how to withhold an option nothing implements", () => {
    expect(isUnavailableOption({ unavailable: ["later"] }, "later")).toBe(true);
    expect(isUnavailableOption({ unavailable: ["later"] }, "now")).toBe(false);
    expect(isUnavailableOption({ unavailable: [] }, "now")).toBe(false);
  });
});

// `on` was unavailable while slice 1 was being built: a request reaching
// `shortlisted` had no way forward. The slice is complete (V14).
// V20 — the one switch that is ON unless someone turns it off (owner,
// 2026-11-18): deploying it changes every buyer's next request.
describe("the validation step", () => {
  it("is on unless a row says otherwise, and both values can be stored", () => {
    expect(defaultSetting("flow.spec_validation")).toBe("on");
    expect(resolveSetting("flow.spec_validation", undefined)).toBe("on");
    expect(resolveSetting("flow.spec_validation", "off")).toBe("off");
    expect(parseSettingValue("flow.spec_validation", "off")).toEqual({ ok: true, value: "off" });
    expect(parseSettingValue("flow.spec_validation", "on")).toEqual({ ok: true, value: "on" });
    expect(PLATFORM_SETTINGS["flow.spec_validation"].inert).toBe(false);
  });
});

// V26: whether an in-platform signature by an external party is sufficient
// evidence is a legal question. The code ships; the switch stays off.
describe("the supplier's signature in the portal", () => {
  it("is off unless a row says otherwise, and both values can be stored", () => {
    expect(defaultSetting("contracts.supplier_signature")).toBe("off");
    expect(parseSettingValue("contracts.supplier_signature", "on")).toEqual({
      ok: true,
      value: "on",
    });
    expect(parseSettingValue("contracts.supplier_signature", "off")).toEqual({
      ok: true,
      value: "off",
    });
    expect(parseSettingValue("contracts.supplier_signature", "yes").ok).toBe(false);
  });

  it("is read by the signing code, so it is not marked inert", () => {
    expect(PLATFORM_SETTINGS["contracts.supplier_signature"].inert).toBe(false);
    expect(PLATFORM_SETTINGS["contracts.supplier_signature"].group).toBe("contracts");
  });
});

describe("the pack-flow switch", () => {
  it("is off unless a row says otherwise", () => {
    expect(defaultSetting("flow.pack_enabled")).toBe("off");
    expect(resolveSetting("flow.pack_enabled", undefined)).toBe("off");
  });

  it("can be switched on and off from the page", () => {
    expect(parseSettingValue("flow.pack_enabled", "off")).toEqual({ ok: true, value: "off" });
    expect(parseSettingValue("flow.pack_enabled", "on")).toEqual({ ok: true, value: "on" });
  });

  it("is honoured when the stored row says on", () => {
    expect(resolveSetting("flow.pack_enabled", "on")).toBe("on");
  });

  it("is read by the pipeline, so it is not marked inert", () => {
    expect(PLATFORM_SETTINGS["flow.pack_enabled"].inert).toBe(false);
  });
});

// The platform sends from no-reply@. An RFQ with no reply address would invite
// the supplier to answer into a mailbox nobody reads.
describe("the RFQ reply address", () => {
  it("has no default — a guessed address is worse than none", () => {
    expect(defaultSetting("rfq.reply_to")).toBe("");
    expect(resolveSetting("rfq.reply_to", undefined)).toBe("");
  });

  it("stores one address, trimmed and lower-cased", () => {
    expect(parseSettingValue("rfq.reply_to", "  Sourcing@Example.com ")).toEqual({
      ok: true,
      value: "sourcing@example.com",
    });
  });

  it("can be cleared", () => {
    expect(parseSettingValue("rfq.reply_to", "")).toEqual({ ok: true, value: "" });
  });

  it("refuses what is not an address", () => {
    for (const bad of ["sourcing", "sourcing@", "@example.com", "a b@example.com", 42]) {
      expect(parseSettingValue("rfq.reply_to", bad).ok, String(bad)).toBe(false);
    }
  });

  it("is read by the batch send, and so is the window", () => {
    expect(PLATFORM_SETTINGS["rfq.reply_to"].inert).toBe(false);
    expect(PLATFORM_SETTINGS["rfq.window_hours"].inert).toBe(false);
  });

  it("the offer target closes a round (V07), so it is live too", () => {
    expect(PLATFORM_SETTINGS["rfq.target_offers"].inert).toBe(false);
  });

  it("the release mode is stored on every pack built (V10), so it is live too", () => {
    expect(PLATFORM_SETTINGS["pack.release_mode"].inert).toBe(false);
  });

  it("the two commission switches are read by every statement: neither is inert", () => {
    expect(PLATFORM_SETTINGS["fee.method"].inert).toBe(false);
    expect(PLATFORM_SETTINGS["fee.base"].inert).toBe(false);
    expect(parseSettingValue("fee.method", "progressive")).toEqual({
      ok: true,
      value: "progressive",
    });
    expect(parseSettingValue("fee.base", "landed")).toEqual({ ok: true, value: "landed" });
    expect(parseSettingValue("fee.base", "everything").ok).toBe(false);
  });

  it("the single rate is gone: the grid replaced it", () => {
    expect(isSettingKey("fee.rate_bps")).toBe(false);
  });
});

describe("reading a value back", () => {
  it("falls back to the default when there is no row", () => {
    expect(resolveSetting("rfq.window_hours", undefined)).toBe(72);
    expect(resolveSetting("rfq.window_hours", null)).toBe(72);
  });

  it("returns what was stored when it still fits", () => {
    expect(resolveSetting("rfq.window_hours", 48)).toBe(48);
    expect(resolveSetting("fee.method", "progressive")).toBe("progressive");
  });

  it("reads a row that no longer makes sense as the default, not as garbage", () => {
    expect(resolveSetting("rfq.window_hours", 100_000)).toBe(72);
    expect(resolveSetting("rfq.window_hours", "soon")).toBe(72);
    expect(resolveSetting("pack.release_mode", { mode: "manual" })).toBe("manual");
  });

  // Withdrawing an option must not silently rewrite what a stored row means.
  it("still reads an option that is no longer selectable", () => {
    expect(resolveSetting("pack.release_mode", "automatic")).toBe("automatic");
  });
});

describe("labels", () => {
  // The page looks these up by key; a missing one prints the raw key.
  it.each([
    ["fr", fr.platformSettings],
    ["en", en.platformSettings],
  ] as const)("every key and group is labelled in %s", (_locale, section) => {
    const keys = section.keys as Record<string, unknown>;
    const hints = section.hints as Record<string, unknown>;
    const groups = section.groups as Record<string, unknown>;
    for (const key of SETTING_KEYS) {
      expect(keys[key], `keys.${key}`).toBeTypeOf("string");
      expect(hints[key], `hints.${key}`).toBeTypeOf("string");
    }
    for (const group of SETTING_GROUPS) {
      expect(groups[group], `groups.${group}`).toBeTypeOf("string");
    }
  });
});
