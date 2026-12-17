import { beforeEach, describe, expect, it } from "vitest";
import type { ProfilePhoto } from "@/contracts/user";
import { clearCachedPhoto, readCachedPhoto, withStableUrl } from "./profile-photo-cache";

class MemoryStorage {
  private readonly items = new Map<string, string>();
  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }
  removeItem(key: string): void {
    this.items.delete(key);
  }
}

const NOW = Date.UTC(2026, 11, 17, 12, 0, 0);
const HOUR = 3_600_000;

function photo(object: string, signature: string): ProfilePhoto {
  return {
    url: `https://bucket.example/${object}?X-Amz-Date=20261217T120000Z&X-Amz-Expires=3600&X-Amz-Signature=${signature}`,
    contentType: "image/png",
    sizeBytes: 100,
  };
}

describe("profile photo cache", () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    withStableUrl(photo("a.png", "first"), NOW, storage);
  });

  it("reuses the stored link for the same object", () => {
    expect(withStableUrl(photo("a.png", "second"), NOW + 1000, storage)).toEqual(photo("a.png", "first"));
  });

  it("uses the new link when the photo was replaced", () => {
    expect(withStableUrl(photo("b.png", "second"), NOW, storage)).toEqual(photo("b.png", "second"));
  });

  it("uses the new link once the stored one expired", () => {
    expect(withStableUrl(photo("a.png", "second"), NOW + HOUR, storage)).toEqual(photo("a.png", "second"));
  });

  it("does not offer a link that is about to expire", () => {
    expect(readCachedPhoto(NOW + HOUR - 30_000, storage)).toBeNull();
  });

  it("clears the cache when the user has no photo", () => {
    expect(withStableUrl(null, NOW, storage)).toBeNull();
    expect(readCachedPhoto(NOW, storage)).toBeNull();
  });

  it("clears the cache on demand", () => {
    clearCachedPhoto(storage);
    expect(readCachedPhoto(NOW, storage)).toBeNull();
  });

  it("ignores corrupted entries", () => {
    storage.setItem("gymbro.profile-photo", "{not json");
    expect(readCachedPhoto(NOW, storage)).toBeNull();
  });
});
