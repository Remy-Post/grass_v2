import { Router, type Request, type Response, type NextFunction } from 'express';
import { ChatRequest, LeadInput, type ChatResponse } from '@lawnguy/brand';
import { INITIAL_FLOW_STATE, advance, openingReply, lastUserMessage } from '../../services/quoteHelper.js';
import { saveLead } from '../../services/leads.js';
import { chatDailyLimiter } from '../../middleware/rateLimit.js';
import { env } from '../../config/env.js';

export const chatRouter = Router();

const limiter = chatDailyLimiter(env.CHAT_DAILY_LIMIT);

chatRouter.post(
  '/chat',
  limiter,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = ChatRequest.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'ValidationError', issues: parsed.error.flatten() });
        return;
      }

      const { messages, flowState = INITIAL_FLOW_STATE, language } = parsed.data;
      const userMessage = lastUserMessage(messages);
      const { lead, ...answer } = userMessage.trim()
        ? advance(flowState, userMessage, language)
        : openingReply(language);

      if (lead) {
        const { website: _honeypot, ...details } = LeadInput.parse(lead);
        await saveLead(details, { source: 'chat', ip: req.ip, userAgent: req.get('user-agent') });
      }
      res.json(answer satisfies ChatResponse);
    } catch (err) {
      next(err);
    }
  },
);
