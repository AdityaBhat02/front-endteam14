import { useEffect, useRef } from 'react';
import Button from '../components/Button';
import Footer from '../components/Footer';
import './Landing.css';

const features = [
  {
    icon: '🏗️',
    title: 'AI Layout Processing',
    desc: 'Upload 2D/3D layout plans — our AI automatically detects plots, dimensions, facing direction, and road access.',
    gradient: 'from-emerald to-teal',
  },
  {
    icon: '🗺️',
    title: 'Interactive Plot Explorer',
    desc: 'Browse available plots on a digital layout. Filter by size, facing, price, and proximity to amenities.',
    gradient: 'from-blue to-cyan',
  },
  {
    icon: '📋',
    title: 'RERA & Legal Compliance',
    desc: 'Verify Katha type, RERA registration status, DC conversion, and all legal documentation in one place.',
    gradient: 'from-amber to-orange',
  },
  {
    icon: '💰',
    title: 'Token Booking & Payments',
    desc: 'Block your preferred plot with a secure token payment. Track transactions and payment milestones.',
    gradient: 'from-violet to-purple',
  },
  {
    icon: '📊',
    title: 'Builder Analytics Dashboard',
    desc: 'Real-time analytics on inventory status, customer interest, conversion rates, and revenue projections.',
    gradient: 'from-rose to-pink',
  },
  {
    icon: '🏢',
    title: 'Multi-Tenant Architecture',
    desc: 'Support multiple builders and projects. Each builder gets a branded portal and inventory management system.',
    gradient: 'from-sky to-indigo',
  },
];

const steps = [
  { num: '01', title: 'Upload Layout', desc: 'Builders upload 2D/3D layout plans of their plotted development project.', icon: '📁' },
  { num: '02', title: 'AI Processing', desc: 'Our AI engine detects plots, dimensions, facing, and road access automatically.', icon: '🤖' },
  { num: '03', title: 'Digital Inventory', desc: 'Raw layout data converts into structured, searchable digital inventory.', icon: '🗄️' },
  { num: '04', title: 'Explore & Book', desc: 'Customers explore plots interactively, compare options, and book with token payments.', icon: '🏡' },
];

const stats = [
  { value: 500, suffix: '+', label: 'Projects Listed' },
  { value: 12000, suffix: '+', label: 'Plots Digitized' },
  { value: 98, suffix: '%', label: 'RERA Verified' },
  { value: 4.9, suffix: '★', label: 'Builder Rating', decimal: true },
];

// Animated counter hook
function useCountUp(target, duration = 2000, decimal = false) {
  const ref = useRef(null);
  const hasRun = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasRun.current) {
          hasRun.current = true;
          const start = performance.now();
          const step = (timestamp) => {
            const progress = Math.min((timestamp - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = target * eased;
            el.textContent = decimal
              ? current.toFixed(1)
              : Math.floor(current).toLocaleString();
            if (progress < 1) requestAnimationFrame(step);
            else el.textContent = decimal ? target.toFixed(1) : target.toLocaleString();
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration, decimal]);
  return ref;
}

function Stat({ value, suffix, label, decimal }) {
  const ref = useCountUp(value, 1800, decimal);
  return (
    <div className="hero-stat">
      <h3>
        <span ref={ref}>0</span>{suffix}
      </h3>
      <p>{label}</p>
    </div>
  );
}

// Scroll reveal hook
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

export default function Landing() {
  useScrollReveal();

  return (
    <div className="landing">
      {/* ── Hero ──────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="pulse" />
            PropTech Platform — Now beta
          </div>

          <h1>
            Digitize Your{' '}
            <span className="gradient-text">Plot Investments</span>
            {' '}with Intelligence
          </h1>

          <p>
            SPIP transforms raw layout plans into interactive digital inventories.
            Explore plots, verify legal compliance, and book with confidence —
            all powered by AI.
          </p>

          <div className="hero-buttons">
            <Button to="/signup" variant="primary" size="lg">
              Start Exploring Plots
            </Button>
            <Button to="/login" variant="secondary" size="lg">
              Builder Login →
            </Button>
          </div>


        </div>

        {/* Floating cards decoration */}
        <div className="hero-floats" aria-hidden="true">
          <div className="float-card float-card-1 glass">
            <span>✓</span> RERA Verified
          </div>
          <div className="float-card float-card-2 glass">
            <span>🤖</span> AI Processed
          </div>
          <div className="float-card float-card-3 glass">
            <span>🔒</span> Secure Booking
          </div>
        </div>
      </section>



      {/* ── Features ──────────────────────────────────── */}
      <section className="features" id="features">
        <div className="features-header reveal">
          <span className="section-label">Platform Features</span>
          <h2>
            Everything You Need for{' '}
            <span className="gradient-text">Smart Plot Investments</span>
          </h2>
          <p>
            From AI-powered layout processing to legal compliance verification,
            SPIP covers the entire plotted real estate journey.
          </p>
        </div>

        <div className="features-grid">
          {features.map((f, i) => (
            <div
              className="feature-card reveal"
              key={i}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <div className="feature-icon-wrap">
                <div className="feature-icon">{f.icon}</div>
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <div className="feature-card-glow" />
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────── */}
      <section className="how-it-works" id="how-it-works">
        <div className="how-it-works-header reveal">
          <span className="section-label">How It Works</span>
          <h2>
            From Layout to <span className="gradient-text">Booking</span> in 4 Steps
          </h2>
          <p>Our streamlined process makes plot investment transparent and efficient.</p>
        </div>

        <div className="steps-grid">
          {steps.map((s, i) => (
            <div
              className="step-card reveal"
              key={s.num}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="step-icon-wrap">
                <span className="step-big-icon">{s.icon}</span>
              </div>
              <div className="step-number">{s.num}</div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
              {i < steps.length - 1 && <div className="step-connector" aria-hidden="true" />}
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────── */}
      <section className="cta-section">
        <div className="cta-card reveal">
          <div className="cta-glow" aria-hidden="true" />
          <span className="section-label">Get Started Today</span>
          <h2>
            Ready to Invest in Your{' '}
            <span className="gradient-text">Dream Plot</span>?
          </h2>
          <p>
            Join builders and investors who are transforming the plotted real
            estate experience with SPIP. Start exploring verified plots today.
          </p>
          <div className="cta-buttons">
            <Button to="/signup" variant="primary" size="lg">
              Create Your Account →
            </Button>
            <Button to="/login" variant="secondary" size="lg">
              Sign In
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
