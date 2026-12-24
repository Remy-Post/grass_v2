import { createHmac } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

const { create, sendEmail } = vi.hoisted(() => ({
  create: vi.fn(async (_doc: Record<string, unknown>) => ({ _id: 'abc123' })),
  sendEmail: vi.fn(async (_email: Record<string, string | undefined>) => true),
}));
vi.mock('../models/Lead.js', () => ({ LeadModel: { create } }));
vi.mock('../services/mailer.js', () => ({ sendEmail }));

import { createApp } from '../app.js';
import {
  CONFIRMATION,
  emailIn,
  ownerMessage,
  postToWebhook,
  suggestedReply,
  webhookHeaders,
  type SavedLead,
} from '../services/leads.js';

const lead: SavedLead = {
  id: 'abc123',
  source: 'contact-form',
  createdAt: new Date('2026-12-22T12:00:00Z'),
  name: 'Jane Doe',
  contact: 'jane@example.com',
  address: '12 Main St, Bradford',
  serviceNeed: 'Mowing',
  language: 'en',
};
type Answer = { ok?: boolean; id?: string; done?: boolean; issues?: { fieldErrors: Record<string, string[]> } };
const FORM = { name: 'Jane Doe', contact: '905 555 0100', address: '12 Main St' };

describe('messages about a request', () => {
  test('finds an email in the contact answer', () => {
    expect(emailIn('jane@example.com')).toBe('jane@example.com');
    expect(emailIn('905 555 0100 or <jane.doe+lawn@mail.example.ca>')).toBe('jane.doe+lawn@mail.example.ca');
    expect(emailIn('905 555 0100')).toBeUndefined();
    expect(emailIn('jane@home')).toBeUndefined();
  });

  test('tells the owner everything, with a map link and a reply to copy', () => {
    const { subject, text } = ownerMessage(lead);
    expect(subject).toBe('Quote request from Jane Doe');
    expect(text).toContain('Address: 12 Main St, Bradford');
    expect(text).toContain('query=12%20Main%20St%2C%20Bradford');
    expect(text).toContain("Hi Jane, it's Remy");
    expect(text).not.toContain('undefined');
  });

  test('suggests a different reply for the spring list', () => {
    expect(suggestedReply({ name: 'Jane', serviceNeed: 'Mowing, starting in spring' })).toContain('list for spring');
    expect(suggestedReply({ name: 'Jane' })).toContain('When is a good time');
  });

  test('gives a French customer a French reply, and the owner the same words in English', () => {
    const { subject, text } = ownerMessage({ ...lead, language: 'fr' });
    expect(subject).toBe('Quote request from Jane Doe (in French)');
    expect(text).toContain('Bonjour Jane, ici Remy');
    expect(text).toContain("Hi Jane, it's Remy");
    expect(suggestedReply({ name: 'Jane', serviceNeed: 'Mowing, starting in spring' }, 'fr')).toContain('le printemps');
  });

  test('makes no promises that are not true', () => {
    const french = ownerMessage({ ...lead, language: 'fr' }).text;
    const all = [CONFIRMATION.en.text, CONFIRMATION.fr.text, ownerMessage(lead).text, french].join('\n');
    expect(all).not.toMatch(/\$\s?\d|insur|assur|licen[cs]e|permis|weed|mauvaises herbes|grub|vers blancs|pest|garanti/i);
  });
});

describe('Grok webhook', () => {
  const url = 'https://hooks.example.com/lead';
  const fetchMock = vi.fn<typeof fetch>();
  const answer = (...statuses: number[]) => {
    for (const status of statuses) fetchMock.mockResolvedValueOnce(new Response(null, { status }));
  };
  beforeEach(() => vi.stubGlobal('fetch', fetchMock));
  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  test('sends a plain key as a bearer token', () => {
    expect(webhookHeaders('crsr_key', 'lead_1', '{}').authorization).toBe('Bearer crsr_key');
    expect(webhookHeaders(undefined, 'lead_1', '{}')).toEqual({ 'content-type': 'application/json' });
  });

  test('signs each delivery when the secret starts with whsec_', () => {
    const key = Buffer.from('a test key, not a real one');
    const now = new Date(1_800_000_000_000);
    const headers = webhookHeaders(`whsec_${key.toString('base64')}`, 'lead_1', '{"a":1}', now);
    const expected = createHmac('sha256', key).update('lead_1.1800000000.{"a":1}').digest('base64');
    expect(headers).toMatchObject({
      'webhook-id': 'lead_1',
      'webhook-timestamp': '1800000000',
      'webhook-signature': `v1,${expected}`,
    });
    expect(headers.authorization).toBeUndefined();
  });

  test('tries again when the other side is down', async () => {
    fetchMock.mockRejectedValueOnce(new Error('no connection'));
    answer(503, 202);
    expect(await postToWebhook(lead, { url, waits: [0, 0, 0] })).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const body = JSON.parse(String(fetchMock.mock.calls[0]![1]!.body));
    expect(body.lead).toMatchObject({ id: 'abc123', name: 'Jane Doe' });
  });

  test('gives up at once when the request is refused', async () => {
    answer(401);
    expect(await postToWebhook(lead, { url, waits: [0, 0, 0] })).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('public routes', () => {
  let server: Server;
  let base = '';
  beforeAll(async () => {
    server = createApp().listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/public`;
  });
  afterAll(() => server.close());
  beforeEach(() => {
    create.mockClear();
    sendEmail.mockClear();
  });

  const post = async (path: string, body: unknown) => {
    const response = await fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    return { status: response.status, body: (await response.json()) as Answer };
  };

  test('saves a request and emails only the owner when the contact is a phone number', async () => {
    const { status, body } = await post('/leads', { ...FORM, website: '' });
    expect(status).toBe(201);
    expect(body).toEqual({ ok: true, id: 'abc123' });
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ ...FORM, source: 'contact-form' }));
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  test('also confirms to the customer when they left an email, without repeating their words', async () => {
    await post('/leads', { ...FORM, name: 'BUY NOW spam.example', contact: 'jane@example.com' });
    const [owner, customer] = sendEmail.mock.calls.map(([email]) => email);
    expect(owner!.replyTo).toBe('jane@example.com');
    expect(customer!.to).toBe('jane@example.com');
    expect(`${customer!.subject}${customer!.text}`).not.toContain('spam.example');
  });

  test('answers bots politely and saves nothing', async () => {
    const { status } = await post('/leads', { ...FORM, website: 'https://spam.example' });
    expect(status).toBe(201);
    expect(create).not.toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
  });

  test('names the fields that are missing', async () => {
    const { status, body } = await post('/leads', { ...FORM, address: '' });
    expect(status).toBe(400);
    expect(Object.keys(body.issues!.fieldErrors)).toEqual(['address']);
  });

  test('the last chat answer saves a request marked as coming from the chat', async () => {
    const flowState = { step: 'address', answers: { name: 'Jane', contact: '905 555 0100', service_need: 'Mowing' } };
    const messages = [{ role: 'user', content: '12 Main St' }];
    const { status, body } = await post('/chat', { messages, flowState });
    expect(status).toBe(200);
    expect(body.done).toBe(true);
    expect(body).not.toHaveProperty('lead');
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ source: 'chat', address: '12 Main St' }));
  });

  test('a made-up chat state cannot save an empty request', async () => {
    const { status } = await post('/chat', {
      messages: [{ role: 'user', content: '12 Main St' }],
      flowState: { step: 'address', answers: {} },
    });
    expect(status).toBe(400);
    expect(create).not.toHaveBeenCalled();
  });
});
