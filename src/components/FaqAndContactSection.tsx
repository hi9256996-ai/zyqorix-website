import React, { useState } from 'react';
import { ChevronDown, Loader2, Mail, Send } from 'lucide-react';
import { SOCIAL_CHANNELS, SUPPORT_INFO } from '../config/siteConfig';

const FAQ_ITEMS = [
  {
    q: 'Are ZYQORIX tournaments free to join?',
    a: 'Yes. ZYQORIX is engineered around free competitive tournament participation so solo players, duos, and full squads can compete on an organized ladder without entry friction.',
  },
  {
    q: 'Which tournament formats does the platform support?',
    a: 'ZYQORIX supports Solo, Duo, and Squad competitive structures. Squad captains can organize team rosters and enter scheduled brackets directly inside the mobile app once released.',
  },
  {
    q: 'How will players receive Match Room IDs and Passwords?',
    a: 'Registered competitors receive verified Room ID and Passcode details in a dedicated Match Room panel ahead of match start, complete with copy-ready actions and countdown timing.',
  },
  {
    q: 'When will the Android APK download become active?',
    a: 'The Download Center is ready for official APK publication. No placeholder or unofficial binary is hosted here—once the signed Android APK link is published, every Download button activates immediately.',
  },
  {
    q: 'Can I customize and export esports squad emblems on this site?',
    a: 'Yes. The ZYQORIX Squad Identity Studio lets you edit layered SVG templates or generate new layered vectors, toggle and reorder layers, customize copy and colors live, save drafts locally, and export clean .svg files without creating an account.',
  },
  {
    q: 'Do I need to sign in to browse the ZYQORIX website?',
    a: 'No. This official ZYQORIX website is completely open and public—no sign-in or registration is required to explore platform features, inspect the 3D showcase, use the Squad Studio, or download the Android APK once released.',
  },
];

type InquiryTopic = 'general' | 'tournament-support' | 'apk-release-alert' | 'partnership';

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function FaqAndContactSection() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [topic, setTopic] = useState<InquiryTopic>('general');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const cleanName = senderName.trim();
    const cleanEmail = senderEmail.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      setFormError('Please enter your name (between 2 and 80 characters).');
      return;
    }
    if (!EMAIL_PATTERN.test(cleanEmail) || cleanEmail.length > 120) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 1500) {
      setFormError('Please provide a message between 10 and 1500 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderName: cleanName,
          senderEmail: cleanEmail,
          topic,
          message: cleanMessage,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setFormError(data?.error || 'Unable to submit your inquiry right now.');
        return;
      }

      setSenderName('');
      setSenderEmail('');
      setMessage('');
      setFormSuccess(
        `Inquiry received (Ref: ${data.referenceId}). Our support team responds within 24 to 48 hours.`
      );
    } catch {
      setFormError('Network error while sending your message. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* 07. FAQ Section */}
      <section id="faq" className="reveal-section border-t border-white/10 py-24 px-6">
        <div className="mx-auto max-w-[1000px]">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-wider text-[#22D3EE]">
              07. FREQUENTLY ASKED QUESTIONS
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Clear Answers Before You Compete
            </h2>
          </div>

          <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-lg font-semibold text-white">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#22D3EE] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 pr-8 text-sm leading-relaxed text-[#A8B1C7]">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 08. Contact Section */}
      <section id="contact" className="reveal-section border-t border-white/10 py-24 px-6">
        <div className="mx-auto max-w-[1280px]">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-wider text-[#22D3EE]">08. CONTACT & SUPPORT</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Connect With the ZYQORIX Team
            </h2>
            <p className="mt-3 text-base text-[#A8B1C7] leading-relaxed">
              Questions about tournament formats, community partnerships, or upcoming Android APK
              distribution? Send a direct inquiry below—no account required.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Validated Public Contact Form */}
            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D101B] p-8">
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-medium text-[#CBD5E1]"
                    >
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Your name or player handle"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#080A12] px-4 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#22D3EE]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-[#CBD5E1]"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      maxLength={120}
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-lg border border-white/12 bg-[#080A12] px-4 py-2.5 text-sm text-white placeholder-[#64748B] focus:border-[#22D3EE]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="block text-xs font-medium text-[#CBD5E1]"
                  >
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as InquiryTopic)}
                    className="mt-2 w-full rounded-lg border border-white/12 bg-[#080A12] px-4 py-2.5 text-sm text-white focus:border-[#22D3EE]"
                  >
                    <option value="general">General Inquiry</option>
                    <option value="tournament-support">Tournament Operations & Formats</option>
                    <option value="apk-release-alert">Android APK Distribution</option>
                    <option value="partnership">Esports Organization & Partnerships</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#CBD5E1]"
                    >
                      Message
                    </label>
                    <span className="font-mono text-[11px] text-[#7E8AA6] tabular-nums">
                      {message.length} / 1500
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    minLength={10}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your question or partnership details..."
                    className="mt-2 w-full rounded-lg border border-white/12 bg-[#080A12] px-4 py-3 text-sm text-white placeholder-[#64748B] focus:border-[#22D3EE]"
                  />
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-[#F87171]/35 bg-[#F87171]/10 px-4 py-2.5 text-xs text-[#FECACA]"
                  >
                    {formError}
                  </p>
                )}

                {formSuccess && (
                  <p
                    role="status"
                    className="rounded-lg border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-4 py-2.5 text-xs text-[#CFFAFE]"
                  >
                    {formSuccess}
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>{submitting ? 'Sending...' : 'Send Inquiry'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Support Information & Configurable Social Channels */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-white/10 bg-[#0D101B] p-8 space-y-5">
                <h3 className="text-xl font-bold text-white">Support Information</h3>
                <dl className="space-y-4 text-sm">
                  <div>
                    <dt className="font-mono text-xs text-[#7E8AA6]">PLAYER SUPPORT</dt>
                    <dd className="mt-1 flex items-center gap-2 text-white">
                      <Mail className="h-4 w-4 text-[#22D3EE]" />
                      <a href={`mailto:${SUPPORT_INFO.email}`} className="hover:text-[#22D3EE]">
                        {SUPPORT_INFO.email}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-[#7E8AA6]">PARTNERSHIPS</dt>
                    <dd className="mt-1 text-white">
                      <a
                        href={`mailto:${SUPPORT_INFO.partnersEmail}`}
                        className="hover:text-[#22D3EE]"
                      >
                        {SUPPORT_INFO.partnersEmail}
                      </a>
                    </dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-[#7E8AA6]">RESPONSE WINDOW</dt>
                    <dd className="mt-1 text-[#CBD5E1]">{SUPPORT_INFO.responseTime}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-xs text-[#7E8AA6]">COVERAGE</dt>
                    <dd className="mt-1 text-[#CBD5E1]">{SUPPORT_INFO.coverage}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0D101B] p-8">
                <h3 className="text-xl font-bold text-white">Official Social Channels</h3>
                <p className="mt-2 text-xs text-[#94A3B8]">
                  Social channel links are centrally configurable and activate as official
                  community hubs launch.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {SOCIAL_CHANNELS.map((channel) =>
                    channel.url ? (
                      <a
                        key={channel.id}
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-white/10 bg-[#090B14] p-4 hover:border-[#22D3EE]/45 transition-colors"
                      >
                        <p className="font-display text-sm font-bold text-white">
                          {channel.label}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#22D3EE]">{channel.handle}</p>
                      </a>
                    ) : (
                      <div
                        key={channel.id}
                        className="rounded-xl border border-white/8 bg-[#090B14] p-4"
                      >
                        <p className="font-display text-sm font-bold text-white">
                          {channel.label}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-[#7E8AA6]">
                          {channel.handle} · Coming Soon
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
