// Contracts of the blocks that need a browser. Each is checked through its interface as a learner or a neighbour sees it.
import { readFile } from "node:fs/promises";
import { deflateRawSync } from "node:zlib";
import { expect, test, type Page } from "playwright/test";

/** The option names also say how far the learner is. */
async function chooseBars(page: Page, bars: string) {
  const option = page.getByRole("option", { name: bars });
  await page.getByLabel("Takte", { exact: true }).selectOption(await option.innerText());
}

/** Opens the Ode at a passage and plays it where the settings say. */
async function practise(page: Page, place: string, hands = "Rechts", bars = "Takte 1 bis 2") {
  await page.goto("app/#ode-1");
  await page.getByRole("radio", { name: hands }).check();
  await chooseBars(page, bars);
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await page.getByLabel(place).check();
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await page.getByRole("button", { name: "Spielen", exact: true }).click();
}
const press = async (page: Page, ...keys: string[]) => {
  for (const key of keys) await page.getByRole("button", { name: key, exact: true }).first().click();
};
const BARS_1_AND_2 = ["E", "E", "F", "G", "G", "F", "E", "D"];
const levelOfBars1And2 = async (page: Page) => {
  await page.goto("app/#ode-1");
  return page.getByRole("option", { name: "Takte 1 bis 2" }).innerText();
};

/** A piano of ten overtones stands in for the room. Returns how to strike its keys. */
async function pianoInTheRoom(page: Page) {
  await page.addInitScript(() => {
    let context: AudioContext;
    let room: MediaStreamAudioDestinationNode;
    Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
      value: async () => {
        context = new AudioContext();
        room = context.createMediaStreamDestination();
        return room.stream;
      },
    });
    Object.assign(window, {
      strike: (keys: number[]) => {
        for (const key of keys) {
          for (let k = 1; k <= 10; k++) {
            const tone = new OscillatorNode(context, { frequency: 440 * 2 ** ((key - 69) / 12) * k });
            const gain = new GainNode(context, { gain: 0.05 / k });
            gain.gain.setTargetAtTime(0, context.currentTime + 0.01, 1 / (1 + k / 2));
            tone.connect(gain).connect(room);
            tone.start();
            tone.stop(context.currentTime + 2);
          }
        }
      },
    });
  });
  return (...keys: number[]) =>
    page.evaluate((all) => (window as unknown as { strike(keys: number[]): void }).strike(all), keys);
}

test.describe("Hear Played Notes", () => {
  test("Screen Keys report each key once, by touch and by computer keyboard", async ({ page }) => {
    await practise(page, "Tasten am Bildschirm");
    await press(page, "D");
    await expect(page.getByText("Das war D. Gesucht: E").first()).toBeVisible();
    await press(page, "E");
    await page.getByRole("button", { name: "E", exact: true }).press("Enter");
    await expect(page.getByText("Weiter: F").first()).toBeVisible();
  });

  test("Microphone reports the notes of a piano, and never names a wrong key", async ({ page }) => {
    const strike = await pianoInTheRoom(page);
    await practise(page, "Klavier, das Mikrofon", "Beide");
    await expect(page.getByText("Fang an: links C, rechts E").first()).toBeVisible();
    await strike(50, 62);
    await expect(page.getByText("Noch nicht gehört: links C, rechts E").first()).toBeVisible();
    await page.waitForTimeout(800);
    await strike(48, 64);
    await expect(page.getByText("Weiter: rechts E").first()).toBeVisible();
    await page.waitForTimeout(700);
    await strike(64);
    await expect(page.getByText("Weiter: rechts F").first()).toBeVisible();
  });

  test("a blocked microphone is explained, and the screen keys still work", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator.mediaDevices, "getUserMedia", {
        value: () => Promise.reject(new DOMException("", "NotAllowedError")),
      });
    });
    await practise(page, "Klavier, das Mikrofon");
    await expect(page.getByRole("alert")).toBeVisible();
    await page.getByRole("button", { name: "Am Bildschirm spielen" }).click();
    await expect(page.getByText("Fang an: E").first()).toBeVisible();
  });
});

for (const [view, look] of [
  ["Staff View", "Nur Noten"],
  ["Staff View with bars", "Balken und Noten"],
  ["Bar View", "Bunte Balken"],
] as const) {
  test(`Show a Passage: ${view} shows the bars of the current moment and marks its notes`, async ({ page }) => {
    await page.goto("app/#weg");
    await page.getByLabel(look).check();
    const notes = page.locator("[data-moment]");
    // before playing: all of the chosen bars, none marked
    await page.goto("app/#ode-1");
    await chooseBars(page, "Takte 1 bis 2");
    await expect(notes).toHaveCount(8);
    await page.getByRole("button", { name: "Nächste Takte" }).click();
    await expect(notes).toHaveCount(7);
    await page.getByRole("radio", { name: "Beide" }).check();
    await chooseBars(page, "Das ganze Stück");
    await expect(notes).toHaveCount(39);
    await expect(page.locator('[data-state="next"]')).toHaveCount(39);
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.getByRole("button", { name: "Spielen", exact: true })).toBeInViewport({ ratio: 1 });

    await practise(page, "Tasten am Bildschirm", "Beide", "Das ganze Stück");
    // 30 notes of the right hand and 9 of the left
    await expect(notes).toHaveCount(39);
    await expect(page.locator('[data-state="now"]')).toHaveCount(2);
    await press(page, "tiefes C", "E");
    await expect(page.locator('[data-state="past"]')).toHaveCount(2);
    await expect(page.locator('[data-state="now"]')).toHaveAttribute("data-moment", "1");
    for (let i = 1; i < 8; i++) await page.getByRole("button", { name: "Überspringen" }).click();
    await expect(page.locator('[data-state="now"]')).toHaveCount(2);
    await expect(page.locator('[data-state="now"]').first()).toHaveAttribute("data-moment", "8");
    const box = (await page.locator('[data-state="now"]').first().boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  });
}

test("Remember Progress: a round is still there after a reload", async ({ page }) => {
  await practise(page, "Tasten am Bildschirm");
  await press(page, ...BARS_1_AND_2);
  await expect(page.getByText(/Ohne Hänger|gezögert|danebengelegen/).first()).toBeVisible();
  await page.reload();
  expect(await levelOfBars1And2(page)).toContain("angefangen");
});

test("Remember Progress: without storage the app says so and goes on", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("", "QuotaExceededError");
    };
  });
  await page.goto("app/#weg");
  await page.getByLabel("Nur Noten").check();
  await expect(page.getByRole("alert")).toContainText("speichert nichts");
  await practise(page, "Tasten am Bildschirm");
  await expect(page.getByText("Fang an: E").first()).toBeVisible();
});

test("Take Progress Along: a file moves progress to another device after the learner agreed", async ({
  page,
  browser,
}) => {
  await practise(page, "Tasten am Bildschirm");
  await press(page, ...BARS_1_AND_2);
  await expect(page.getByRole("button", { name: "Anhalten" })).toBeVisible();
  await page.goto("app/#weg");
  await page.getByText("Sichern und laden").click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Als Datei sichern" }).click();
  const file = await (await download).path();

  const other = await (await browser.newContext({ baseURL: new URL("/", page.url()).href })).newPage();
  const open = async (given: Parameters<ReturnType<Page["getByLabel"]>["setInputFiles"]>[0]) => {
    await other.goto("app/#weg");
    await other.reload();
    await other.getByText("Sichern und laden").click();
    await other.getByLabel("Datei laden").setInputFiles(given);
  };
  await open({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(other.getByText("keinen lesbaren Lernstand").first()).toBeVisible();
  await open(file);
  await expect(other.getByText("Die Datei enthält einen Lernstand").first()).toBeVisible();
  expect(await levelOfBars1And2(other)).toContain("neu");
  await open(file);
  await other.getByRole("button", { name: "Hinzufügen" }).click();
  await expect(other.getByText("ist hinzugefügt").first()).toBeVisible();
  expect(await levelOfBars1And2(other)).toContain("angefangen");
  await other.context().close();
});

test("Sound Notes in Time: the app plays a passage and hands back", async ({ page }) => {
  await practise(page, "Tasten am Bildschirm");
  await page.getByRole("button", { name: "Vorspielen" }).click();
  await expect(page.locator('[data-state="now"]')).toHaveAttribute("data-moment", "2");
  await page.getByRole("button", { name: "Anhalten" }).click();
  await expect(page.locator('[data-state="now"]')).toHaveAttribute("data-moment", "0");
});

test("Learn Pieces: a piece shows its source on request; imprint and privacy are on the app's start page", async ({
  page,
}) => {
  await page.goto("app/#weg");
  await expect(page.getByRole("link", { name: "Datenschutz" })).toBeVisible();
  await page.getByRole("link", { name: "Zum Stück" }).click();
  await expect(page.getByRole("button", { name: "Spielen", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Datenschutz" })).toBeHidden();
  await expect(page.getByText("CC BY 4.0")).toBeHidden();
  await page.getByRole("button", { name: "Über dieses Stück" }).click();
  await expect(page.getByText("CC BY 4.0")).toBeVisible();
  await page.getByRole("link", { name: "Zurück" }).click();
  await expect(page.getByRole("link", { name: "Impressum" })).toBeVisible();
  await page.getByRole("link", { name: "Mikrofon testen" }).click();
  await expect(page.getByRole("link", { name: "Impressum" })).toBeHidden();
  await page.getByRole("link", { name: "Zurück" }).click();
  await expect(page.getByRole("link", { name: "Impressum" })).toBeVisible();
});

test("Practise a Piece: a clean round leads on to the next passage without a touch", async ({ page }) => {
  await practise(page, "Tasten am Bildschirm", "Links");
  await press(page, "tiefes C", "tiefes G");
  await expect(page.getByText("Ohne Hänger").first()).toBeVisible();
  await expect(page.getByText("Takte 3 bis 4, linke Hand")).toBeVisible();
  await expect(page.getByText("Fang an: C").first()).toBeVisible();
});

test("Practise a Piece: after a slip the same passage comes again, unless the learner pauses", async ({ page }) => {
  await practise(page, "Tasten am Bildschirm", "Links");
  await press(page, "tiefes D", "tiefes C", "tiefes G");
  await expect(page.getByText("In Takt 1 danebengelegen").first()).toBeVisible();
  await expect(page.getByText("Fang an: C").first()).toBeVisible();
  await expect(page.getByText("Takte 1 bis 2, linke Hand")).toBeVisible();
  await press(page, "tiefes D", "tiefes C", "tiefes G");
  await page.getByRole("button", { name: "Anhalten" }).click();
  await page.waitForTimeout(3500);
  await expect(page.getByRole("button", { name: "Noch einmal" })).toBeVisible();
});

test("Practise a Piece: at the piano, who plays on starts the next passage at once", async ({ page }) => {
  const strike = await pianoInTheRoom(page);
  await practise(page, "Klavier, das Mikrofon", "Links");
  await expect(page.getByText("Fang an: C").first()).toBeVisible();
  await strike(48);
  await expect(page.getByText("Weiter: G").first()).toBeVisible();
  await page.waitForTimeout(800);
  await strike(55);
  await expect(page.getByRole("button", { name: "Anhalten" })).toBeVisible();
  await page.waitForTimeout(1000);
  await strike(48);
  // sooner than the pause would end by itself, and the note that started the passage counts
  await expect(page.getByText("Weiter: G").first()).toBeVisible({ timeout: 1200 });
  await expect(page.getByText("Takte 3 bis 4, linke Hand")).toBeVisible();
});

test("Practise a Piece: records only on request, and saves sound and notes as a file", async ({ page }) => {
  const strike = await pianoInTheRoom(page);
  await practise(page, "Klavier, das Mikrofon", "Links");
  await expect(page.getByRole("img", { name: "Das Mikrofon hört zu." })).toBeVisible();
  const saves = page.getByRole("button", { name: "Aufnahme speichern" });
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await expect(saves).toBeHidden();
  await page.getByLabel("Mein Spiel aufnehmen").check();
  await expect(page.getByRole("img", { name: "Das Mikrofon hört zu und nimmt auf." })).toBeVisible();
  await strike(48);
  await expect(page.getByText("Weiter: G").first()).toBeVisible();
  const download = page.waitForEvent("download");
  await saves.click();
  const file = JSON.parse(await readFile(await (await download).path(), "utf8"));
  expect(file).toMatchObject({ version: 1, piece: "ode-1", from: 0 });
  expect(file.audio).toMatch(/^data:audio\/wav;base64,.{10000}/);
  expect(file.log).toHaveLength(1);
  expect(file.log[0]).toMatchObject({ before: { part: "L", index: 0 }, after: { index: 1 } });
  // off means gone
  await page.getByLabel("Mein Spiel aufnehmen").uncheck();
  await expect(saves).toBeHidden();
});

test("Practise a Piece: the result comes and goes without moving the notes, and a pressed key ends it", async ({
  page,
}) => {
  await practise(page, "Tasten am Bildschirm", "Links");
  const places = () =>
    page.evaluate(() =>
      ["[data-moment]", ".screen-keys"].map((each) =>
        Math.round(document.querySelector(each)!.getBoundingClientRect().top),
      ),
    );
  await page.waitForTimeout(300);
  const before = await places();
  await press(page, "tiefes D");
  expect(await places()).toEqual(before);
  await press(page, "tiefes C", "tiefes G");
  const toast = page.getByText("In Takt 1 danebengelegen");
  await expect(toast).toBeVisible();
  expect(await places()).toEqual(before);
  await page.waitForTimeout(800);
  await press(page, "tiefes C");
  await expect(page.getByText("Weiter: G").first()).toBeVisible({ timeout: 1000 });
  await expect(toast).toBeHidden();
  expect(await places()).toEqual(before);
});

for (const [place, width, height] of [
  ["Tasten am Bildschirm", 360, 740],
  ["Klavier, das Mikrofon", 360, 640],
  ["Klavier, das Mikrofon", 700, 340],
  ["Klavier, das Mikrofon", 820, 700],
  ["Klavier, das Mikrofon", 1180, 720],
] as const) {
  test(`Practise a Piece: the current line is whole in view, ${place} at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await pianoInTheRoom(page);
    await practise(page, place, "Beide", "Das ganze Stück");
    await expect(page.locator('[data-state="now"]')).toHaveCount(2);
    await page.waitForTimeout(400);
    const hidden = () =>
      page.evaluate(() => {
        const box = (each: string) => document.querySelector(each)!.getBoundingClientRect();
        const line = document.querySelector('[data-state="now"]')!.closest("[data-line]")!.getBoundingClientRect();
        const [frame, keys] = [box(".notes"), box(".screen-keys")];
        return [
          frame.top - line.top,
          line.bottom - frame.bottom,
          frame.bottom - keys.top,
          keys.bottom - innerHeight,
          23 - keys.height,
        ]
          .map(Math.round)
          .filter((pixels) => pixels > 0);
      });
    // however low the keys are, their names stay readable below the black ones
    const name = page.locator(".screen-keys").getByText("G", { exact: true }).first();
    await expect(name).toBeInViewport({ ratio: 1 });
    for (let i = 0; i < 29; i++) {
      await expect.poll(hidden, `moment ${i}`).toEqual([]);
      await page.getByRole("button", { name: "Überspringen" }).click();
    }
  });
}

test("Learn Pieces: every piece opens where the learner left it, with its own hand and bars", async ({ page }) => {
  await page.goto("app/#weg");
  await expect(page.getByRole("heading", { name: "Neue Rhythmen" })).toBeVisible();
  await page.getByRole("link", { name: "Für Elise" }).click();
  await page.getByRole("radio", { name: "Links" }).check();
  await chooseBars(page, "Takte 4 bis 5");
  await page.getByRole("link", { name: "Zurück" }).click();
  await page.getByRole("link", { name: "Ode an die Freude Fünf" }).click();
  await expect(page.getByRole("radio", { name: "Rechts" })).toBeChecked();
  await page.getByRole("radio", { name: "Beide" }).check();
  await page.reload();
  await expect(page.getByRole("radio", { name: "Beide" })).toBeChecked();
  await page.goto("app/#weg");
  await expect(page.getByText("Hier warst du zuletzt")).toBeVisible();
  await expect(page.getByRole("link", { name: "Weiter" })).toHaveAttribute("href", "#ode-1");
  await page.getByRole("link", { name: /Für Elise.*Takte 4 bis 5, linke Hand/ }).click();
  await expect(page.getByRole("radio", { name: "Links" })).toBeChecked();
  await expect(page.getByLabel("Takte", { exact: true }).locator("option:checked")).toContainText("Takte 4 bis 5");
});

test("Show a Passage: every piece is drawn whole, note for note, without an error", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  for (const { id, score } of JSON.parse(await readFile("src/data/repertoire.json", "utf8")) as Drawn[]) {
    await page.goto(`app/#${id}`);
    await page.getByRole("radio", { name: "Beide" }).check();
    const whole = await page.getByRole("option", { name: "Das ganze Stück" }).innerText();
    await page.getByLabel("Takte", { exact: true }).selectOption(whole);
    // notes that one hand starts together are drawn as one
    const chords = new Set(score.notes.map((note) => `${note.hand}${note.start}`)).size;
    await expect(page.locator("[data-moment]"), id).toHaveCount(chords);
    const excess = await page.locator(".staves").evaluate((box) => {
      const ends = [...box.querySelectorAll("[data-line]")].map((line) => line.getBoundingClientRect().right);
      return Math.max(...ends) - box.getBoundingClientRect().right;
    });
    expect(excess, `${id} fits its box`).toBeLessThanOrEqual(3);
  }
  expect(errors).toEqual([]);
});
interface Drawn {
  id: string;
  score: { notes: { hand: string; start: number }[] };
}

const openSong = async (page: Page, title: string, shelf: string) => {
  await page.goto("app/#frei");
  await page.getByRole("region", { name: shelf }).getByRole("button", { name: title }).click();
};
/** A song with four bars and B flat, as a program would write it. */
const NOTES = `<?xml version="1.0"?><score-partwise><part id="P1">${[1, 2, 3, 4]
  .map(
    (
      bar,
    ) => `<measure number="${bar}">${bar === 1 ? "<attributes><divisions>1</divisions><key><fifths>-1</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time></attributes>" : ""}
    <note><pitch><step>B</step><alter>-1</alter><octave>4</octave></pitch><duration>2</duration></note>
    <note><pitch><step>A</step><octave>4</octave></pitch><duration>2</duration></note></measure>`,
  )
  .join("")}</part></score-partwise>`;

/** A zip archive with these files, packed. */
function zip(files: Record<string, string>): Buffer {
  const entries = Object.entries(files);
  const [locals, centrals]: [Buffer[], Buffer[]] = [[], []];
  let offset = 0;
  for (const [name, text] of entries) {
    const packed = deflateRawSync(text);
    const head = Buffer.alloc(26);
    head.writeUInt16LE(20, 0);
    head.writeUInt16LE(8, 4);
    head.writeUInt32LE(packed.length, 14);
    head.writeUInt32LE(Buffer.byteLength(text), 18);
    head.writeUInt16LE(name.length, 22);
    const local = Buffer.concat([Buffer.from("PK\x03\x04"), head, Buffer.from(name), packed]);
    const where = Buffer.alloc(14);
    where.writeUInt32LE(offset, 10);
    centrals.push(Buffer.concat([Buffer.from("PK\x01\x02\x14\x00"), head, where, Buffer.from(name)]));
    locals.push(local);
    offset += local.length;
  }
  const end = Buffer.alloc(18);
  end.writeUInt16LE(entries.length, 4);
  end.writeUInt16LE(entries.length, 6);
  end.writeUInt32LE(Buffer.concat(centrals).length, 8);
  end.writeUInt32LE(offset, 12);
  return Buffer.concat([...locals, ...centrals, Buffer.from("PK\x05\x06"), end]);
}

test("Switch Modes: the app opens in the half used last", async ({ page }) => {
  await page.goto("app/");
  await expect(page.getByRole("link", { name: "Lernen" })).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Frei spielen" }).click();
  await expect(page.getByRole("button", { name: "O Tannenbaum" })).toBeVisible();
  for (const address of ["app/", "app/#weg"]) {
    await page.goto("about:blank");
    await page.goto(address);
    await expect(page.getByRole("link", { name: "Frei spielen" })).toHaveAttribute("aria-current", "page");
  }
  await page.getByRole("link", { name: "Lernen" }).click();
  await expect(page.getByRole("heading", { name: "Neue Rhythmen" })).toBeVisible();
  await page.goto("about:blank");
  await page.goto("app/");
  await expect(page.getByRole("link", { name: "Lernen" })).toHaveAttribute("aria-current", "page");
});

test("Offer Songs: a collection can be shown alone, and stays chosen after a song", async ({ page }) => {
  await page.goto("app/#frei");
  await page.getByRole("button", { name: "Weihnachtslieder" }).click();
  await expect(page.getByRole("button", { name: "Bruder Jakob" })).toHaveCount(0);
  await page.getByRole("button", { name: "O Tannenbaum" }).click();
  await expect(page.getByRole("heading", { name: "O Tannenbaum" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("button", { name: "O Tannenbaum" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Bruder Jakob" })).toHaveCount(0);
});

for (const [name, buffer] of [
  ["Mein Lied.musicxml", Buffer.from(NOTES)],
  [
    "Mein Lied.mxl",
    zip({
      "META-INF/container.xml": '<container><rootfiles><rootfile full-path="a/song.xml"/></rootfiles></container>',
      "a/song.xml": NOTES,
    }),
  ],
] as const) {
  test(`Load Notes: ${name} becomes an own song that can be played, renamed and deleted`, async ({ page }) => {
    await page.goto("app/#frei");
    await page.getByLabel("Noten laden").setInputFiles({ name, mimeType: "application/octet-stream", buffer });
    await expect(page.getByRole("textbox", { name: "Titel" })).toHaveValue("Mein Lied");
    await expect(page.locator("[data-moment]")).toHaveCount(8);
    await page.getByRole("button", { name: "Speichern und spielen" }).click();
    await expect(page.getByRole("heading", { name: "Mein Lied" })).toBeVisible();
    await page.getByRole("button", { name: "Zurück zu den Liedern" }).click();

    await page.getByRole("button", { name: "Mein Lied ändern" }).click();
    await page.getByRole("dialog").getByLabel("Titel").fill("Unser Lied");
    await page.getByRole("button", { name: "Umbenennen" }).click();
    await page.reload();
    await expect(page.getByRole("region", { name: "Meine" }).getByText("Unser Lied")).toBeVisible();
    await page.getByRole("button", { name: "Unser Lied ändern" }).click();
    await page.getByRole("button", { name: "Löschen" }).click();
    await page.getByRole("button", { name: "Wirklich löschen" }).click();
    await expect(page.getByText("Unser Lied")).toHaveCount(0);
  });
}

test("Load Notes: a file without notes is refused, and nothing changes", async ({ page }) => {
  await page.goto("app/#frei");
  for (const text of ["no notes", "PK\x03\x04 broken"]) {
    await page
      .getByLabel("Noten laden")
      .setInputFiles({ name: "x.mxl", mimeType: "application/zip", buffer: Buffer.from(text) });
    await expect(page.getByRole("alert")).toContainText("kann die App nicht lesen");
  }
  await expect(page.getByRole("region", { name: "Meine" })).toHaveCount(0);
});

test("Play Freely: the notes follow the keys, a tap goes to a note, and one hand can play alone", async ({ page }) => {
  await openSong(page, "Schneeflöckchen, Weißröckchen", "Weihnachtslieder");
  await page.getByRole("button", { name: "Einstellungen" }).click();
  await page.getByLabel("Tasten am Bildschirm").check();
  await page.getByRole("button", { name: "Einstellungen" }).click();
  const now = page.locator('[data-state="now"]');
  await expect(now.first()).toHaveAttribute("data-moment", "0");
  await press(page, "E");
  await expect(now.first()).toHaveAttribute("data-moment", "1");
  await page.locator('[data-moment="4"]').first().click({ force: true });
  await expect(now.first()).toHaveAttribute("data-moment", "4");
  const all = await page.locator("[data-moment]").count();
  await page.getByRole("button", { name: "Links", exact: true }).click();
  await expect.poll(() => page.locator("[data-moment]").count()).toBeLessThan(all);
  await expect(page.getByRole("button", { name: "Rechts", exact: true })).toHaveAttribute("aria-pressed", "true");
  // nothing of this is practice
  await page.goto("app/#weg");
  await expect(page.getByText("Fang hier an")).toBeVisible();
});

test("Play Freely: the app plays at the chosen tempo and hands over where it stopped", async ({ page }) => {
  await openSong(page, "Alle meine Entchen", "Kinderlieder");
  await page.getByRole("button", { name: "Schneller" }).click();
  await expect(page.getByText("100")).toBeVisible();
  await page.getByRole("button", { name: "Vorspielen" }).click();
  const now = page.locator('[data-state="now"]').first();
  await expect(now).toHaveAttribute("data-moment", "2");
  await page.getByRole("button", { name: "Anhalten" }).click();
  const stopped = await now.getAttribute("data-moment");
  expect(Number(stopped)).toBeGreaterThanOrEqual(2);
  await page.waitForTimeout(800);
  await expect(now).toHaveAttribute("data-moment", stopped!);
});

test("Play Freely: at the piano the notes follow the sound", async ({ page }) => {
  const strike = await pianoInTheRoom(page);
  await openSong(page, "O Tannenbaum", "Weihnachtslieder");
  await expect(page.getByText("Zwei Sekunden still sein")).toBeVisible();
  await expect(page.getByText("Zwei Sekunden still sein")).toBeHidden({ timeout: 6000 });
  await strike(60);
  await expect(page.locator('[data-state="now"]').first()).toHaveAttribute("data-moment", "1");
  await page.waitForTimeout(700);
  await strike(65);
  await expect(page.locator('[data-state="now"]').first()).toHaveAttribute("data-moment", "2");
});

test("Play Freely: every song of the app is drawn whole and within its box", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  const collections = JSON.parse(await readFile("src/data/songs.json", "utf8")) as { songs: { title: string }[] }[];
  for (const { title } of collections.flatMap((each) => each.songs)) {
    await page.goto("app/#frei");
    await page.getByRole("button", { name: title }).first().click();
    await expect(page.locator('[data-state="now"]').first(), title).toBeVisible();
    const excess = await page.locator(".staves").evaluate((box) => {
      const ends = [...box.querySelectorAll("[data-line]")].map((line) => line.getBoundingClientRect().right);
      return Math.max(...ends) - box.getBoundingClientRect().right;
    });
    expect(excess, `${title} fits its box`).toBeLessThanOrEqual(3);
    await page.getByRole("button", { name: "Zurück zu den Liedern" }).click();
  }
  expect(errors).toEqual([]);
});

test("Show a Passage: triplets are grouped, and a note held into the next bars is drawn in each", async ({ page }) => {
  const note = (step: string, length: number, tie = "") =>
    `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>${length}</duration>${tie}</note>`;
  const bars = [
    `<attributes><divisions>3</divisions></attributes>${note("C", 1)}${note("D", 1)}${note("E", 1)}${note("F", 9, '<tie type="start"/>')}`,
    note("F", 12, '<tie type="stop"/>'),
  ];
  const xml = `<score-partwise><part id="P">${bars.map((bar) => `<measure>${bar}</measure>`).join("")}</part></score-partwise>`;
  await page.goto("app/#frei");
  await page.getByLabel("Noten laden").setInputFiles({ name: "a.xml", mimeType: "text/xml", buffer: Buffer.from(xml) });
  await expect(page.locator("[data-moment]")).toHaveCount(5);
  await expect(page.locator('[data-moment="3"]')).toHaveCount(2);
  await expect(page.locator(".abcjs-triplet").first()).toBeAttached();
});
