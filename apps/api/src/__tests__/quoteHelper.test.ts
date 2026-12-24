import { describe, expect, test } from 'vitest';
import { LANGUAGES, LeadInput, type ChatFlowState, type Language } from '@lawnguy/brand';
import { INITIAL_FLOW_STATE, advance, isOutOfArea, openingReply } from '../services/quoteHelper.js';

const ANSWERS = ['Yes, Bradford', 'Mowing', 'Every week', 'Normal', 'Jane Doe', '905 555 0100', '12 Main St'];

function talk(answers: string[], start: ChatFlowState = INITIAL_FLOW_STATE, language: Language = 'en') {
  let flowState = start;
  return answers.map((answer) => {
    const result = advance(flowState, answer, language);
    flowState = result.flowState;
    return result;
  });
}

describe('quote chat', () => {
  test('opens by asking about the location', () => {
    const { flowState, done, reply } = openingReply();
    expect(flowState.step).toBe('location');
    expect(done).toBe(false);
    expect(reply).toContain('Bradford');
  });

  test('asks every question in order and ends in one valid quote request', () => {
    const results = talk(ANSWERS);
    expect(results.map(({ flowState }) => flowState.step)).toEqual([
      'service_need',
      'cadence',
      'yard_state',
      'name',
      'contact',
      'address',
      'done',
    ]);
    expect(results.filter(({ lead }) => lead)).toHaveLength(1);
    expect(LeadInput.parse(results.at(-1)!.lead)).toEqual({
      name: 'Jane Doe',
      contact: '905 555 0100',
      address: '12 Main St',
      serviceNeed: 'Mowing',
      cadence: 'Every week',
      yardState: 'Normal',
      language: 'en',
    });
  });

  test('asks a French visitor the same questions in French', () => {
    const english = talk(ANSWERS);
    const french = talk(['Oui, à Bradford', ...ANSWERS.slice(1)], INITIAL_FLOW_STATE, 'fr');
    expect(openingReply('fr').reply).toContain('Bonjour');
    expect(french.map(({ flowState }) => flowState.step)).toEqual(english.map(({ flowState }) => flowState.step));
    french.forEach(({ reply }, i) => expect(reply).not.toBe(english[i]!.reply));
    expect(LeadInput.parse(french.at(-1)!.lead).language).toBe('fr');
  });

  test('does not send the request again when the visitor keeps typing', () => {
    const { flowState } = talk(ANSWERS).at(-1)!;
    const [again] = talk(['Thanks!'], flowState);
    expect(again!.done).toBe(true);
    expect(again!.lead).toBeUndefined();
  });

  test('asks again when the contact is not a phone number or an email', () => {
    const { flowState } = talk(ANSWERS.slice(0, 5)).at(-1)!;
    const [vague, good] = talk(['just call me', 'jane@example.com'], flowState);
    expect(vague!.flowState.step).toBe('contact');
    expect(good!.flowState.step).toBe('address');
  });

  test('cuts very long answers to what a request can hold', () => {
    const long = 'x'.repeat(4000);
    const { lead } = talk(['Yes', long, long, long, long, `${long}@example.com`, long]).at(-1)!;
    expect(LeadInput.safeParse(lead).success).toBe(true);
  });

  test('stops early outside Bradford without making a request', () => {
    const [result] = talk(['No, I am in Toronto']);
    expect(result!.done).toBe(true);
    expect(result!.lead).toBeUndefined();
    expect(result!.reply).toContain('Bradford');
  });

  test('never talks about prices, insurance, licences, reviews or weed, grub and pest treatment', () => {
    const contact = talk(ANSWERS.slice(0, 5)).at(-1)!.flowState;
    const replies = LANGUAGES.flatMap((language) => [
      openingReply(language),
      ...talk(ANSWERS, INITIAL_FLOW_STATE, language),
      ...talk(['Barrie'], INITIAL_FLOW_STATE, language),
      ...talk(['call me'], contact, language),
    ])
      .map(({ reply }) => reply)
      .join('\n');
    expect(replies).not.toMatch(/\$\s?\d|insur|assur|licen[cs]e|permis|review|weed|mauvaises herbes|grub|vers blancs|pest|herbicide/i);
  });

  test('knows the common towns outside the area', () => {
    for (const answer of ['No, I am in Toronto', 'Newmarket', 'barrie', 'nope', 'Non', 'non, à Barrie', 'pas à Bradford']) expect(isOutOfArea(answer)).toBe(true);
    for (const answer of ['Yes, in Bradford', 'Bradford ON', 'BWG', 'Oui, à Bradford', 'north Bradford']) expect(isOutOfArea(answer)).toBe(false);
  });
});
