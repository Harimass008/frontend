import test from "node:test";
import assert from "node:assert/strict";
import { validPurchaseCode, validateSignupField } from "../src/data/validation.js";
import { conditionsForGender, normalizeGender } from "../src/data/journey.js";

test("purchase code rejects punctuation, markup, whitespace and malformed separators", () => {
  for (const code of ["", "!!", "<b>x</b>", "ABCDE", "A".repeat(33), "ABC DEF", "-ABC123", "ABC123-", "ABC--123"]) {
    assert.equal(validPurchaseCode(code), false, code);
  }
  for (const code of ["LEMORA2026", " LV-2026-0421 ", "abc123", "123456"]) {
    assert.equal(validPurchaseCode(code), true, code);
  }
});

test("signup names accept Tamil and common name punctuation but reject markup/numbers", () => {
  for (const name of ["123 <b>x</b>", "123", "A", "<script>alert(1)</script>", "A".repeat(81)]) {
    assert.ok(validateSignupField("name", { name }, "register"), name);
  }
  for (const name of ["அருண் குமார்", "Anne-Marie", "O’Connor", "K. Kumar"]) {
    assert.equal(validateSignupField("name", { name }, "register"), "", name);
  }
});

test("signup mobile checks length, Indian prefix, invalid characters and repeated digits", () => {
  for (const phone of ["0000000000", "9999999999", "1234567890", "987654321", "98765432100", "abc9876543210"]) {
    assert.ok(validateSignupField("phone", { phone }, "register"), phone);
  }
  for (const phone of ["9876543210", "+91 98765 43210", "6987654321"]) {
    assert.equal(validateSignupField("phone", { phone }, "register"), "", phone);
  }
});

test("registration password strength and confirmation do not restrict existing login passwords", () => {
  for (const password of ["aaaaaaaa", "AAAAAAAA", "Abcdefgh", "Abc12345", "Aa1!", "Aa1!" + "a".repeat(125)]) {
    assert.ok(validateSignupField("password", { password }, "register"), password);
  }
  assert.equal(validateSignupField("password", { password: "Demo@1234" }, "register"), "");
  assert.equal(validateSignupField("password", { password: "old-password" }, "login"), "");
  assert.ok(validateSignupField("confirmPassword", { password: "Demo@1234", confirmPassword: "different" }, "register"));
});

test("male filtering removes only the three requested conditions, including stale selections", () => {
  const choices = ["Diabetes", "Menopause-Related Issues", "Irregular Menstruation", "Polycystic Ovary Syndrome (PCOS)", "Breast Cancer", "Other (Please Specify)"];
  assert.deepEqual(conditionsForGender(choices, "Male"), ["Diabetes", "Breast Cancer", "Other (Please Specify)"]);
  assert.deepEqual(conditionsForGender(choices, "Female"), choices);
  assert.deepEqual(conditionsForGender(choices, "Other"), choices);
  assert.equal(normalizeGender("male"), "Male");
  assert.equal(normalizeGender("Female"), "Female");
  assert.equal(normalizeGender("invalid"), "");
});
