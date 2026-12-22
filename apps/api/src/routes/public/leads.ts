import { Router, type Request, type Response, type NextFunction } from 'express';
import { LeadInput } from '@lawnguy/brand';
import { saveLead } from '../../services/leads.js';
import { leadHourlyLimiter } from '../../middleware/rateLimit.js';
import { env } from '../../config/env.js';

export const leadsRouter = Router();

const limiter = leadHourlyLimiter(env.LEAD_HOURLY_LIMIT);

leadsRouter.post(
  '/leads',
  limiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Bots fill in every field, also the hidden one. They get the same answer as everybody else.
      if (typeof req.body?.website === 'string' && req.body.website.trim()) {
        res.status(201).json({ ok: true, id: 'received' });
        return;
      }

      const parsed = LeadInput.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'ValidationError', issues: parsed.error.flatten() });
        return;
      }

      const { website: _honeypot, ...details } = parsed.data;
      const id = await saveLead(details, {
        source: 'contact-form',
        ip: req.ip,
        userAgent: req.get('user-agent'),
      });
      res.status(201).json({ ok: true, id });
    } catch (err) {
      next(err);
    }
  },
);
