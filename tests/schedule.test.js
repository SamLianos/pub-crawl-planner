import { describe, it, expect } from "vitest";
import { legFor, scheduleFor } from "../src/core/schedule.js";

const a = { lat:-27.4698, lon:153.0251, stay:45 };
const b = { lat:-27.4575, lon:153.0355, stay:30 };

describe("schedule", () => {
  it("uses the street route when there is one", () => {
    const route = { legs:[{ distance:1200, duration:900 }] };
    expect(legFor([a,b], route, 0)).toEqual({ distance:1200, duration:900, approx:false });
  });
  it("falls back to a straight-line estimate with a 30% detour", () => {
    const leg = legFor([a,b], null, 0);
    expect(leg.approx).toBe(true);
    expect(leg.duration).toBeCloseTo(leg.distance/1.35);
    expect(legFor([a,b], null, 1)).toBeNull();
  });
  it("chains stays and walks from the kick-off time", () => {
    const route = { legs:[{ distance:1200, duration:900 }] };   // 15 minute walk
    const sch = scheduleFor({ start:"19:00", stops:[a,b] }, route);
    expect(sch).toEqual([
      { arrive:19*60,      leave:19*60+45 },
      { arrive:19*60+60,   leave:19*60+90 }
    ]);
  });
  it("defaults to 7 pm and a 45 minute stay", () => {
    const sch = scheduleFor({ start:"", stops:[{ lat:0, lon:0 }] }, null);
    expect(sch).toEqual([{ arrive:19*60, leave:19*60+45 }]);
    expect(scheduleFor(undefined, null)).toEqual([]);
  });
});
