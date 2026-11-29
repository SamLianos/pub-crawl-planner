import { describe, it, expect } from "vitest";
import { metres, mins, clock, esc } from "../src/lib/format.js";
import { haversine } from "../src/lib/geo.js";

describe("format", () => {
  it("metres rounds short distances to 10 m and switches to km at 950 m", () => {
    expect(metres(null)).toBe("—");
    expect(metres(234)).toBe("230 m");
    expect(metres(949)).toBe("950 m");
    expect(metres(1000)).toBe("1.0 km");
    expect(metres(2345)).toBe("2.3 km");
  });
  it("mins shows minutes, then hours and padded minutes", () => {
    expect(mins(null)).toBe("—");
    expect(mins(600)).toBe("10 min");
    expect(mins(3600)).toBe("1h 00");
    expect(mins(3900)).toBe("1h 05");
  });
  it("clock wraps past midnight and uses am/pm", () => {
    expect(clock(19*60)).toBe("7:00 pm");
    expect(clock(0)).toBe("12:00 am");
    expect(clock(12*60)).toBe("12:00 pm");
    expect(clock(24*60 + 30)).toBe("12:30 am");
    expect(clock(-30)).toBe("11:30 pm");
  });
  it("esc neutralises HTML", () => {
    expect(esc(`<a href="x">Tom's & co</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;Tom&#39;s &amp; co&lt;/a&gt;");
    expect(esc(null)).toBe("");
  });
  it("haversine is about 1.1 km between Queen St Mall and Fortitude Valley", () => {
    const d = haversine({lat:-27.4698,lon:153.0251},{lat:-27.4575,lon:153.0355});
    expect(d).toBeGreaterThan(1500);
    expect(d).toBeLessThan(1800);
  });
});
