import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

// Clean up expired entries every 10 minutes
setInterval(() => {
  const now = Date.now();
  Object.keys(store).forEach(key => {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  });
}, 10 * 60 * 1000);

export const rateLimit = (options: {
  windowMs?: number;
  maxRequests?: number;
  keyGenerator?: (req: Request) => string;
}) => {
  const {
    windowMs = 60 * 60 * 1000, // 1 hour default
    maxRequests = 5,
    keyGenerator = (req: Request) => {
      const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
      return `${ip}`;
    },
  } = options;

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyGenerator(req);
    const now = Date.now();

    if (!store[key] || store[key].resetTime < now) {
      store[key] = {
        count: 1,
        resetTime: now + windowMs,
      };
      return next();
    }

    store[key].count++;

    if (store[key].count > maxRequests) {
      const retryAfter = Math.ceil((store[key].resetTime - now) / 1000);
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        error: 'Too many requests. Please try again later.',
        retryAfterSeconds: retryAfter,
      });
    }

    next();
  };
};

// Specific rate limiter for scan endpoints
export const scanRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  maxRequests: 5,
  keyGenerator: (req: Request) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const token = req.params.token || 'unknown';
    return `scan:${token}:${ip}`;
  },
});

export default rateLimit;
