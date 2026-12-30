import assert from "node:assert/strict";
import { test } from "node:test";
import { groupOpeningHours } from "@/lib/opening-hours";
import { sanitizeRichText } from "@/lib/rich-text";
import { updateSiteSchema } from "@/lib/validation/site";

test("treść bloku nie wniesie na stronę obcego kodu", () => {
  const clean = (html: string) => sanitizeRichText(html, false);

  assert.equal(clean("<p>a</p><script>alert(1)</script>"), "<p>a</p>");
  assert.equal(clean('<p onclick="x()" style="color:red">a</p>'), "<p>a</p>");
  assert.equal(clean('<a href="javascript:alert(1)">a</a>'), "<a>a</a>");
  assert.equal(clean('<a href="//zla.example">a</a>'), "<a>a</a>");
  assert.equal(clean('<img src=x onerror="alert(1)">'), "");

  const allowed =
    '<h2>T</h2><p><strong>a</strong> <em>b</em></p><ul><li>c</li></ul><a href="tel:600000000">d</a><a href="/o-nas">e</a>';
  assert.equal(clean(allowed), allowed);
  assert.equal(
    sanitizeRichText("<h2>a</h2><h3>b</h3>", true),
    "<h3>a</h3><h4>b</h4>",
  );
});

test("dni o tych samych godzinach łączą się w jeden wiersz", () => {
  const long = { open: "08:00", close: "20:00" };
  const short = { open: "10:00", close: "13:00" };

  assert.deepEqual(
    groupOpeningHours([long, long, long, long, short, null, null]),
    [
      { days: "Poniedziałek–czwartek", hours: "8:00–20:00" },
      { days: "Piątek", hours: "10:00–13:00" },
      { days: "Sobota–niedziela", hours: "nieczynne" },
    ],
  );
});

test("witryna nie może zająć adresu panelu", () => {
  const accepts = (slug: string) =>
    updateSiteSchema.safeParse({ slug }).success;

  assert.ok(accepts("fizjo-domcix"));
  assert.ok(!accepts("admin"));
  assert.ok(!accepts("Fizjo"));
  assert.ok(!accepts(""));
});
