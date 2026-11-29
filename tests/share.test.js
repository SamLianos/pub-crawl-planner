import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { encodeCrawl, matchFragment, decodeFragment, unpackCrawl, packCrawl } from "../src/core/share.js";
import { VENUES } from "../src/core/venues.js";

const venue = VENUES[0];
const crawl = {
  id:"x", name:"Saturday sesh", date:"2026-12-05", start:"18:30",
  stops:[
    { ...venue, notes:"Booking under Sam", stay:60, game:{ t:"trivia", x:"Q?", a:"A." } },
    { id:"manual/abc", name:"Mate's place", lat:-27.4, lon:153.0, kind:1,
      address:"Added by hand", notes:"", stay:30, game:null }
  ]
};

describe("share links", () => {
  it("round-trips a crawl through a compressed link fragment", async () => {
    const frag = await encodeCrawl(crawl);
    expect(frag.startsWith("c2=")).toBe(true);
    const m = matchFragment("#" + frag);
    const back = unpackCrawl(await decodeFragment(m.tag, m.payload));
    expect(back.name).toBe("Saturday sesh");
    expect(back.date).toBe("2026-12-05");
    expect(back.start).toBe("18:30");
    expect(back.stops).toHaveLength(2);
    expect(back.stops[0].address).toBe(venue.address);   // looked up from bundled data
    expect(back.stops[0].game).toEqual({ t:"trivia", x:"Q?", a:"A." });
    expect(back.stops[1].game).toBeNull();
    expect(back.stops[1].address).toBe("");             // manual spots carry no address
  });

  it("ignores addresses that aren't crawl links", () => {
    expect(matchFragment("")).toBeNull();
    expect(matchFragment("#about")).toBeNull();
    expect(matchFragment("#c3=abc")).toBeNull();
  });

  it("packs to the same wire format as the original single-file app", () => {
    expect(packCrawl(crawl).p[0]).toEqual(
      [venue.id, venue.name, +venue.lat.toFixed(5), +venue.lon.toFixed(5), venue.kind,
       "Booking under Sam", 60, { t:"trivia", x:"Q?", a:"A." }]);
  });

  it("still opens a link made by the original single-file app", async () => {
    const fixture = JSON.parse(readFileSync(new URL("./fixtures/legacy-link.json", import.meta.url), "utf8"));
    const m = matchFragment(new URL(fixture.url).hash);
    expect(m).not.toBeNull();
    const back = unpackCrawl(await decodeFragment(m.tag, m.payload));
    expect(back.name).toBe(fixture.expect.name);
    expect(back.stops.map(s => s.name)).toEqual(fixture.expect.stops);
  });
});
