const test = require("node:test");
const assert = require("node:assert");
const protect = require("../middleware/authMiddleware");
const loginLimiter = require("../middleware/loginLimiter");
const { addPayment, updatePayment } = require("../controllers/paymentController");

// A minimal stand-in for an Express response
const fakeResponse = () => {
  const res = { statusCode: 200, listeners: [] };
  res.status = (code) => ((res.statusCode = code), res);
  res.json = (body) => ((res.body = body), res);
  res.on = (event, callback) => res.listeners.push(callback);
  res.finish = () => res.listeners.forEach((callback) => callback());
  return res;
};

test("protected routes reject a request without a token", () => {
  const res = fakeResponse();
  protect({ headers: {} }, res, () => assert.fail("should not continue"));
  assert.strictEqual(res.statusCode, 401);
});

test("a payment with a negative amount is rejected", async () => {
  const res = fakeResponse();
  await addPayment({ body: { title: "Bill", amount: -5, dueDate: "2027-01-01" } }, res);
  assert.strictEqual(res.statusCode, 400);
});

test("an unknown payment status is rejected", async () => {
  const res = fakeResponse();
  await updatePayment({ body: { status: "Unknown" }, params: {} }, res);
  assert.strictEqual(res.statusCode, 400);
});

test("login is blocked after five failed attempts", () => {
  const req = { ip: "1.1.1.1", body: { email: "a@b.com" } };

  for (let i = 0; i < 5; i += 1) {
    const res = fakeResponse();
    loginLimiter(req, res, () => res.status(401));
    res.finish();
  }

  const res = fakeResponse();
  loginLimiter(req, res, () => assert.fail("should be blocked"));
  assert.strictEqual(res.statusCode, 429);
});

test("parallel login attempts cannot bypass the limit", () => {
  const req = { ip: "2.2.2.2", body: { email: "c@d.com" } };
  let reached = 0;

  // No response has finished yet, as with requests sent at the same moment
  for (let i = 0; i < 20; i += 1) {
    loginLimiter(req, fakeResponse(), () => (reached += 1));
  }

  assert.strictEqual(reached, 5);
});