// Blocks repeated failed logins. Counts are kept in memory, so they reset on restart.
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map();

const loginLimiter = (req, res, next) => {
  const key = `${req.ip}|${String(req.body?.email || "").trim().toLowerCase()}`;
  const now = Date.now();
  let entry = attempts.get(key);

  if (!entry || now > entry.resetAt) {
    entry = { count: 0, resetAt: now + WINDOW_MS };
    attempts.set(key, entry);
  }

  if (entry.count >= MAX_FAILURES) {
    return res.status(429).json({
      success: false,
      message: "Too many failed attempts. Please try again in 15 minutes."
    });
  }

  // Count the attempt before checking the password, so parallel requests can't slip through
  entry.count += 1;

  res.on("finish", () => {
    if (res.statusCode === 200) attempts.delete(key);
    // Only wrong passwords (401) should use up an attempt
    else if (res.statusCode !== 401) entry.count -= 1;
  });

  next();
};

module.exports = loginLimiter;