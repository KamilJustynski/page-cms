import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { detectImage } from "@/lib/image";
import { UnsupportedFileError } from "@/lib/errors";
import { preparePhoto } from "@/lib/photo";
import { getFile } from "@/lib/storage";
import { updateSiteSchema } from "@/lib/validation/site";

const accepts = (input: unknown) => updateSiteSchema.safeParse(input).success;

test("format obrazu wynika z zawartości pliku", () => {
  const bytes = (text: string) => new Uint8Array(Buffer.from(text, "latin1"));

  assert.equal(detectImage(bytes("\x89PNG\r\n\x1a\n…")), "png");
  assert.equal(detectImage(bytes("\xff\xd8\xff\xe0")), "jpg");
  assert.equal(detectImage(bytes("RIFF\0\0\0\0WEBPVP8 ")), "webp");
  assert.equal(detectImage(bytes("RIFF\0\0\0\0WAVEfmt ")), null);
  assert.equal(detectImage(bytes("<svg onload='alert(1)'>")), null);
  assert.equal(detectImage(bytes("")), null);
});

test("nazwa pliku nie sięgnie poza katalog z plikami", async () => {
  assert.equal(await getFile("../package.json"), null);
  assert.equal(await getFile("..%2f.env"), null);
});

test("dane kontaktowe są sprawdzane", () => {
  for (const phone of ["600000000", "+48 600 000 000", "(22) 123-45-67"]) {
    assert.ok(accepts({ phone }), phone);
  }
  for (const phone of ["", "-------", "123", "zadzwoń"]) {
    assert.ok(!accepts({ phone }), phone);
  }
  assert.ok(accepts({ postalCode: "00-950", email: "a@example.com" }));
  assert.ok(!accepts({ postalCode: "00950" }));
  assert.ok(!accepts({ email: "a@" }));
  assert.ok(accepts({ phone: null, email: null }));
  assert.ok(!accepts({}));
  assert.ok(!accepts({ color: "orange" }));
});

test("godziny otwarcia obejmują siedem dni i mają właściwą kolejność", () => {
  const week = (open: string, close: string) => ({
    openingHours: [{ open, close }, ...Array(6).fill(null)],
  });

  assert.ok(accepts(week("08:00", "16:30")));
  assert.ok(!accepts(week("16:00", "08:00")));
  assert.ok(!accepts(week("8:00", "16:00")));
  assert.ok(!accepts(week("08:00", "24:00")));
  assert.ok(!accepts({ openingHours: [null] }));
});

test("zdjęcie jest obracane, zmniejszane i zapisywane jako WebP bez danych aparatu", async () => {
  const create = { width: 3000, height: 1500, channels: 3 as const };
  const original = await sharp({ create: { ...create, background: "red" } })
    .jpeg()
    .withMetadata({ orientation: 6 })
    .toBuffer();

  const result = await sharp(await preparePhoto(original)).metadata();
  assert.equal(result.format, "webp");
  assert.deepEqual([result.width, result.height], [1200, 2400]);
  assert.equal(result.exif, undefined);

  await assert.rejects(
    preparePhoto(original.subarray(0, 60)),
    UnsupportedFileError,
  );
  const huge = await sharp({
    create: { ...create, width: 9000, height: 9000, background: "red" },
  })
    .png()
    .toBuffer();
  await assert.rejects(preparePhoto(huge), UnsupportedFileError);

  await assert.rejects(
    preparePhoto(new Uint8Array(Buffer.from("<svg/>"))),
    UnsupportedFileError,
  );
});
