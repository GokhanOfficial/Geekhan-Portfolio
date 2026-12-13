import { expect, it } from "vitest";
import { spinalPlate } from "@/lib/spinal";

it.each([
  { length: 720, offset: 4, narrow: false },
  { length: 1350, offset: 98, narrow: true },
])("builds drawable indexed nerve bands (narrow=$narrow)", ({ length, offset, narrow }) => {
  const { networks, notes, stem } = spinalPlate(length, offset, narrow);
  expect(notes).toHaveLength(3);
  expect(stem.getAttribute("exposure").count).toBe(stem.getAttribute("position").count);
  expect(networks).toHaveLength(4);
  for (const band of networks) {
    const { count } = band.getAttribute("position");
    const indices = band.index!.array;
    expect(band.boundingBox?.isEmpty()).toBe(false);
    expect(band.getAttribute("signal").count).toBe(count);
    expect(indices.length % 2).toBe(0);
    expect(indices.every((index) => index < count)).toBe(true);
    expect(band.getAttribute("signal").array.every(Number.isFinite)).toBe(true);
  }
});
