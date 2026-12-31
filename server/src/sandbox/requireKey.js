import 'dotenv/config';

// Every vendor checks its own API key header, like a real API would.
export function requireKey(headerName, envName) {
  return (req, res, next) => {
    if (req.get(headerName) !== process.env[envName]) {
      return res.status(401).json({ error: `Missing or wrong ${headerName} header` });
    }
    next();
  };
}
