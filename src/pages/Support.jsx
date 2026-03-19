import React, { useState } from 'react';
import './Support.css';

const faqs = [
  {
    q: 'How do I book a plot on SPIP?',
    a: 'Browse available plots using the interactive marketplace, select your preferred plot, and click "Book Now". You can then pay a token amount to block the plot while completing verification.',
  },
  {
    q: 'What is a token payment?',
    a: 'A token payment (usually 1-5% of plot price) secures/blocks a plot for you for a specified period while you complete legal verification and arrange full financing.',
  },
  {
    q: 'How do I verify RERA status of a project?',
    a: 'Each project card shows its RERA registration status. You can click "View RERA Details" on any project to see the registration number and verify it on the official RERA portal.',
  },
  {
    q: 'Can I compare multiple plots?',
    a: 'Yes! Select up to 4 plots on the marketplace by clicking the checkbox, then click "Compare Selected" to see a side-by-side comparison of price, area, facing, and amenities.',
  },
  {
    q: 'How does AI layout processing work?',
    a: 'Builders upload 2D or 3D layout plans (PDF, CAD, or image formats). Our AI engine detects individual plots, boundaries, dimensions, road access, and facing direction automatically.',
  },
  {
    q: 'What documents do I need as a buyer?',
    a: 'You need Aadhaar, PAN card, and bank statements. For loans, additional documents may be required. Our platform helps you track and upload all required documents in one place.',
  },
  {
    q: 'How do I export my plot inventory as a builder?',
    a: 'In the Builder Dashboard, navigate to the Inventory tab, apply filters if needed, then click the "Export" button to download a CSV file with all plot details.',
  },
  {
    q: 'Is my payment information secure?',
    a: 'All payments are processed through PCI-DSS compliant payment gateways. SPIP never stores raw card data. All transactions are SSL-encrypted end-to-end.',
  },
];

export default function Support() {
  const [openFaq, setOpenFaq] = useState(null);
  const [formSent, setFormSent] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSend = (e) => {
    e.preventDefault();
    setFormSent(true);
    setContactForm({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setFormSent(false), 3000);
  };

  return (
    <div className="support-page">
      {formSent && <div className="toast toast-success">✓ Message sent! We'll reply within 24 hours.</div>}

      <div className="support-header">
        <h1>Help & Support</h1>
        <p className="subtitle">Find answers or reach out to our team</p>
      </div>

      {/* Support channels */}
      <div className="support-channels">
        {[
          { icon: '✉️', title: 'Email Support', desc: 'support@spip.in', action: 'Send Email', href: 'mailto:support@spip.in' },
          { icon: '📞', title: 'Phone Support', desc: '+91 1800-SPIP-IN (Mon–Sat, 9am–6pm)', action: 'Call Now', href: 'tel:+911800774746' },
          { icon: '💬', title: 'Live Chat', desc: 'Chat with our team in real-time', action: 'Start Chat', href: '#contact' },
        ].map((ch) => (
          <a key={ch.title} href={ch.href} className="channel-card glass">
            <div className="channel-icon">{ch.icon}</div>
            <h3>{ch.title}</h3>
            <p>{ch.desc}</p>
            <span className="channel-action">{ch.action} →</span>
          </a>
        ))}
      </div>

      <div className="support-body">
        {/* FAQ */}
        <section className="faq-section">
          <h2>Frequently Asked Questions</h2>
          <p className="section-sub">Quick answers to common questions</p>

          <div className="faq-list">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className={`faq-item glass ${openFaq === idx ? 'open' : ''}`}
              >
                <button
                  className="faq-question"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                >
                  <span>{faq.q}</span>
                  <span className="faq-chevron">{openFaq === idx ? '▲' : '▼'}</span>
                </button>
                <div className="faq-answer">
                  <p>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact form */}
        <section className="contact-section" id="contact">
          <h2>Send Us a Message</h2>
          <p className="section-sub">Our team typically responds within 24 hours</p>

          <form className="contact-form glass" onSubmit={handleSend}>
            <div className="form-row">
              <div className="form-group">
                <label>Your Name</label>
                <input
                  type="text"
                  placeholder="Full name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Subject</label>
              <select
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                required
              >
                <option value="">Select a topic…</option>
                <option value="booking">Plot Booking</option>
                <option value="payment">Payment Issue</option>
                <option value="legal">Legal / RERA Query</option>
                <option value="technical">Technical Problem</option>
                <option value="builder">Builder Account</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Message</label>
              <textarea
                rows={5}
                placeholder="Describe your issue or question in detail…"
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                required
              />
            </div>

            <button type="submit" className="btn-send">Send Message →</button>
          </form>
        </section>
      </div>
    </div>
  );
}
