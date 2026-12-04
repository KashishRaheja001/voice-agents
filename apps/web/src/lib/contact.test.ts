import { describe, expect, it } from "vitest";
import { bookingLink, emailAddress, whatsappLink } from "./contact";

describe("whatsappLink", () => {
  it("builds a wa.me link from digits", () => {
    expect(whatsappLink("+91 98765 43210")).toBe("https://wa.me/919876543210");
  });
  it("rejects missing or too short numbers", () => {
    expect(whatsappLink(undefined)).toBeNull();
    expect(whatsappLink("98765")).toBeNull();
  });
});

describe("emailAddress", () => {
  it("accepts a plain address", () => {
    expect(emailAddress(" hello@example.com ")).toBe("hello@example.com");
  });
  it("rejects junk and missing values", () => {
    expect(emailAddress(undefined)).toBeNull();
    expect(emailAddress("not an email")).toBeNull();
    expect(emailAddress("a@b")).toBeNull();
    expect(emailAddress('x"@evil.com')).toBeNull();
  });
});

describe("bookingLink", () => {
  it("accepts https links", () => {
    expect(bookingLink("https://cal.com/121labs/intro")).toBe("https://cal.com/121labs/intro");
  });
  it("rejects other schemes and junk", () => {
    expect(bookingLink("javascript:alert(1)")).toBeNull();
    expect(bookingLink("http://cal.com/x")).toBeNull();
    expect(bookingLink("not a url")).toBeNull();
    expect(bookingLink("")).toBeNull();
  });
});
