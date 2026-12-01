import { describe, expect, it } from "vitest";
import { classify } from "./classify";

describe("classify", () => {
  it("do-not-call always wins, even with a booked slot", () => {
    expect(classify("interested", "Saturday 11 am", true)).toEqual({ status: "Not Interested", interest_level: "Low" });
  });

  it("a booked slot is a Site Visit in real estate", () => {
    expect(classify(null, "Saturday 11 am", false)).toEqual({ status: "Site Visit", interest_level: "High" });
    expect(classify(null, "Saturday 11 am", false, null, "real_estate").status).toBe("Site Visit");
  });

  it("a booked slot is a Meeting in an agency workspace", () => {
    expect(classify(null, "Thursday 4 pm", false, null, "agency")).toEqual({ status: "Meeting", interest_level: "High" });
  });

  it("reads interest wording as whole words", () => {
    expect(classify("not interested", null, false).status).toBe("Not Interested");
    expect(classify("casino fan", null, false).status).toBe("Contacted");
    expect(classify("follow up", null, false).status).toBe("Follow Up");
    expect(classify("interested", null, false).status).toBe("Interested");
  });

  it("a very short call with nothing gathered is No Answer", () => {
    expect(classify(null, null, false, 3).status).toBe("No Answer");
    expect(classify(null, null, false, 40).status).toBe("Contacted");
  });
});
