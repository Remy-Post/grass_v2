import type { ChatFlowState, ChatMessage, QuoteHelperStep } from '@lawnguy/brand';
import type { LeadDetails } from './leads.js';

/**
 * The scripted quote chat. It asks one question at a time and ends in a saved quote request.
 * Pure functions with no database and no AI, so it can only ever say what is written here.
 */

const STEP_ORDER: QuoteHelperStep[] = [
  'location',
  'service_need',
  'cadence',
  'yard_state',
  'name',
  'contact',
  'address',
  'done',
];

const STEP_QUESTIONS: Record<QuoteHelperStep, string> = {
  location: 'Hi! I can get your quote started. Is the yard in Bradford West Gwillimbury?',
  service_need:
    'What do you need help with? Mowing, trimming, a cleanup, seeding, garden beds, or not sure yet?',
  cadence: 'How often? Every week, every two weeks, or just once?',
  yard_state: 'How does the lawn look now? Pretty normal, overgrown, or in need of a full cleanup?',
  name: 'Thanks. I can send this to Remy for you. What is your name?',
  contact: 'What is the best phone number or email to reach you?',
  address: 'Last one. What is the address of the yard?',
  done: 'Remy has your request. If you want to add something or send photos, text him.',
};

const NOT_CONTACT = 'I need a phone number or an email so Remy can reach you. Which one works best?';

export const INITIAL_FLOW_STATE: ChatFlowState = {
  step: 'location',
  answers: {},
};

export function isOutOfArea(answer: string): boolean {
  const a = answer.trim().toLowerCase();
  if (a === 'no' || a === 'nope' || a.startsWith('no,') || a.includes('not in')) return true;
  return ['toronto', 'newmarket', 'barrie', 'aurora'].some((town) => a.includes(town));
}

function looksLikeContact(answer: string): boolean {
  return /\S@\S+\.\S/.test(answer) || answer.replace(/\D/g, '').length >= 7;
}

export type AdvanceResult = {
  reply: string;
  flowState: ChatFlowState;
  done: boolean;
  /** Set once, when the last question is answered. The caller saves it. */
  lead?: LeadDetails;
};

export function advance(current: ChatFlowState, userMessage: string): AdvanceResult {
  const answer = userMessage.trim();

  if (current.step === 'done') {
    return { reply: STEP_QUESTIONS.done, flowState: current, done: true };
  }
  if (current.step === 'contact' && !looksLikeContact(answer)) {
    return { reply: NOT_CONTACT, flowState: current, done: false };
  }

  const answers: Record<string, string> = { ...current.answers, [current.step]: answer };

  if (current.step === 'location' && isOutOfArea(answer)) {
    return {
      reply:
        'I only work in Bradford West Gwillimbury right now. If you live just outside it, send Remy a message anyway. He will tell you honestly if he can help.',
      flowState: { step: 'done', answers },
      done: true,
    };
  }

  const next = STEP_ORDER[STEP_ORDER.indexOf(current.step) + 1] ?? 'done';
  if (next !== 'done') {
    return { reply: STEP_QUESTIONS[next], flowState: { step: next, answers }, done: false };
  }

  return {
    reply: `Got it. Remy will read this and get back to you to set up a quick look at the yard. If you have photos, text them to him.`,
    flowState: { step: 'done', answers },
    done: true,
    lead: {
      name: (answers.name ?? '').slice(0, 120),
      contact: (answers.contact ?? '').slice(0, 200),
      address: answer.slice(0, 300),
      serviceNeed: answers.service_need?.slice(0, 120),
      cadence: answers.cadence?.slice(0, 40),
      yardState: answers.yard_state?.slice(0, 40),
    },
  };
}

export function openingReply(): AdvanceResult {
  return {
    reply: STEP_QUESTIONS.location,
    flowState: INITIAL_FLOW_STATE,
    done: false,
  };
}

export function lastUserMessage(messages: ChatMessage[]): string {
  return messages.filter(({ role }) => role === 'user').at(-1)?.content ?? '';
}
