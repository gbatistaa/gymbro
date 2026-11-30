import { describe, expect, it } from "vitest";
import {
  PROFILE_PHOTO_MAX_BYTES,
  PROFILE_PHOTO_MESSAGES,
  profilePhotoFileSchema,
  profilePhotoSourceSchema,
} from "@/contracts/user";
import { CROPPED_PHOTO_MAX_SIZE, croppedPhotoSize } from "./crop-image";

const square = (side: number) => ({ x: 0, y: 0, width: side, height: side });
const fileOf = (bytes: number, type: string) => new File([new Uint8Array(bytes)], "photo", { type });

describe("croppedPhotoSize", () => {
  it("keeps small crops at their own size", () => {
    expect(croppedPhotoSize(square(300))).toBe(300);
  });

  it("caps large crops at the maximum side", () => {
    expect(croppedPhotoSize(square(4000))).toBe(CROPPED_PHOTO_MAX_SIZE);
  });

  it("rounds fractional crops and never returns zero", () => {
    expect(croppedPhotoSize(square(120.6))).toBe(121);
    expect(croppedPhotoSize(square(0.2))).toBe(1);
  });
});

describe("profile photo schemas", () => {
  const overOneMegabyte = PROFILE_PHOTO_MAX_BYTES + 1;

  it("accepts a source above 1 MB, since the crop shrinks it", () => {
    expect(profilePhotoSourceSchema.safeParse(fileOf(overOneMegabyte, "image/jpeg")).success).toBe(true);
  });

  it("still rejects a cropped file above 1 MB", () => {
    const result = profilePhotoFileSchema.safeParse(fileOf(overOneMegabyte, "image/webp"));
    expect(result.error?.issues[0]?.message).toBe(PROFILE_PHOTO_MESSAGES.tooLarge);
  });

  it("rejects a source that is not an image", () => {
    const result = profilePhotoSourceSchema.safeParse(fileOf(10, "application/pdf"));
    expect(result.error?.issues[0]?.message).toBe(PROFILE_PHOTO_MESSAGES.unsupportedType);
  });
});
