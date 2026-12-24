import type { ChatFlowState, ChatMessage, Language, QuoteHelperStep } from '@lawnguy/brand';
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

type Script = Record<QuoteHelperStep | 'not_contact' | 'out_of_area' | 'sent', string>;

const SCRIPT: Record<Language, Script> = {
  en: {
    location: 'Hi! I can get your quote started. Is the yard in Bradford West Gwillimbury?',
    service_need:
      'What do you need help with? Mowing, trimming, a cleanup, seeding, garden beds, or not sure yet?',
    cadence: 'How often? Every week, every two weeks, or just once?',
    yard_state: 'How does the lawn look now? Pretty normal, overgrown, or in need of a full cleanup?',
    name: 'Thanks. I can send this to Remy for you. What is your name?',
    contact: 'What is the best phone number or email to reach you?',
    address: 'Last one. What is the address of the yard?',
    done: 'Remy has your request. If you want to add something or send photos, send a text.',
    not_contact: 'I need a phone number or an email so Remy can reach you. Which one works best?',
    out_of_area:
      'Remy only works in Bradford West Gwillimbury right now. If you live just outside it, send a message anyway. You will get an honest answer.',
    sent: 'Got it. Remy will read this and get back to you to set up a quick look at the yard. If you have photos, you can text them.',
  },
  fr: {
    location: 'Bonjour! Je peux lancer votre demande de soumission. Le terrain est-il à Bradford West Gwillimbury?',
    service_need:
      'De quoi avez-vous besoin? Tonte, bordures, nettoyage, ensemencement, plates-bandes, ou pas encore certain?',
    cadence: 'À quelle fréquence? Chaque semaine, aux deux semaines, ou une seule fois?',
    yard_state: 'De quoi la pelouse a-t-elle l’air en ce moment? Plutôt normale, très longue, ou à nettoyer au complet?',
    name: 'Merci. Je peux envoyer le tout à Remy. Quel est votre nom?',
    contact: 'Quel est le meilleur numéro de téléphone ou courriel pour vous joindre?',
    address: 'Dernière question. Quelle est l’adresse du terrain?',
    done: 'Remy a votre demande. Pour ajouter un détail ou envoyer des photos, envoyez un texto.',
    not_contact: 'Il me faut un numéro de téléphone ou un courriel pour que Remy puisse vous joindre. Lequel préférez-vous?',
    out_of_area:
      'Pour l’instant, Remy travaille seulement à Bradford West Gwillimbury. Si vous habitez tout près, écrivez quand même. Vous aurez une réponse honnête.',
    sent: 'C’est noté. Remy va lire votre demande et vous répondre pour planifier une courte visite du terrain. Si vous avez des photos, vous pouvez les envoyer par texto.',
  },
};

export const INITIAL_FLOW_STATE: ChatFlowState = {
  step: 'location',
  answers: {},
};

export function isOutOfArea(answer: string): boolean {
  const a = answer.trim().toLowerCase();
  if (/^(no|nope|non)\b/.test(a) || /\bnot in\b|\bpas (à|a|dans)(\s|$)/.test(a)) return true;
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

export function advance(current: ChatFlowState, userMessage: string, language: Language = 'en'): AdvanceResult {
  const say = SCRIPT[language];
  const answer = userMessage.trim();

  if (current.step === 'done') {
    return { reply: say.done, flowState: current, done: true };
  }
  if (current.step === 'contact' && !looksLikeContact(answer)) {
    return { reply: say.not_contact, flowState: current, done: false };
  }

  const answers: Record<string, string> = { ...current.answers, [current.step]: answer };

  if (current.step === 'location' && isOutOfArea(answer)) {
    return {
      reply: say.out_of_area,
      flowState: { step: 'done', answers },
      done: true,
    };
  }

  const next = STEP_ORDER[STEP_ORDER.indexOf(current.step) + 1] ?? 'done';
  if (next !== 'done') {
    return { reply: say[next], flowState: { step: next, answers }, done: false };
  }

  return {
    reply: say.sent,
    flowState: { step: 'done', answers },
    done: true,
    lead: {
      name: (answers.name ?? '').slice(0, 120),
      contact: (answers.contact ?? '').slice(0, 200),
      address: answer.slice(0, 300),
      serviceNeed: answers.service_need?.slice(0, 120),
      cadence: answers.cadence?.slice(0, 40),
      yardState: answers.yard_state?.slice(0, 40),
      language,
    },
  };
}

export function openingReply(language: Language = 'en'): AdvanceResult {
  return {
    reply: SCRIPT[language].location,
    flowState: INITIAL_FLOW_STATE,
    done: false,
  };
}

export function lastUserMessage(messages: ChatMessage[]): string {
  return messages.filter(({ role }) => role === 'user').at(-1)?.content ?? '';
}
