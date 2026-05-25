'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import '../wedding.css';

export default function WeddingPage() {
  const [navOpen, setNavOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [countdown, setCountdown] = useState({ days: '--', hours: '--', minutes: '--', seconds: '--' });
  const [weddingDayReached, setWeddingDayReached] = useState(false);

  // Page entrance fade
  const [pageVisible, setPageVisible] = useState(false);

  // ─── Page entrance animation ───
  useEffect(() => {
    const t = setTimeout(() => setPageVisible(true), 100);
    return () => clearTimeout(t);
  }, []);

  // ─── Countdown logic ───
  useEffect(() => {
    const WEDDING_DATE = new Date('2026-06-06T19:00:00+03:00').getTime();

    function pad(n) {
      return String(Math.max(0, n)).padStart(2, '0');
    }

    function tick() {
      const now = Date.now();
      const diff = WEDDING_DATE - now;

      if (diff <= 0) {
        setCountdown({ days: '00', hours: '00', minutes: '00', seconds: '00' });
        setWeddingDayReached(true);
        return;
      }

      setCountdown({
        days: pad(Math.floor(diff / (1000 * 60 * 60 * 24))),
        hours: pad(Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))),
        minutes: pad(Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))),
        seconds: pad(Math.floor((diff % (1000 * 60)) / 1000)),
      });
    }

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  // ─── Navbar scroll + scroll indicator ───
  useEffect(() => {
    function handleScroll() {
      setNavScrolled(window.scrollY > 60);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ─── Scroll reveal animations ───
  useEffect(() => {
    function onScroll() {
      const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
      els.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.88) {
          el.classList.add('visible');
        }
      });
    }

    // Stagger children
    document.querySelectorAll('.timeline-item, .ceremony-grid .card, .std-details .std-detail-item').forEach((el, i) => {
      el.style.transitionDelay = `${i * 0.1}s`;
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // run on load
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ─── Floating background petals ───
  useEffect(() => {
    const PETAL_EMOJIS = ['🌸', '🌺', '✿', '❀'];

    function spawnBackgroundPetal() {
      const petal = document.createElement('div');
      petal.style.cssText = `
        position: fixed;
        left: ${Math.random() * 100}%;
        bottom: -30px;
        font-size: ${0.6 + Math.random() * 0.5}rem;
        opacity: 0;
        pointer-events: none;
        z-index: 0;
        animation: floatPetal ${14 + Math.random() * 10}s linear forwards;
      `;
      petal.textContent = PETAL_EMOJIS[Math.floor(Math.random() * PETAL_EMOJIS.length)];
      document.body.appendChild(petal);
      setTimeout(() => petal.remove(), 28000);
    }

    const interval = setInterval(spawnBackgroundPetal, 4000);
    return () => clearInterval(interval);
  }, []);

  // ─── Smooth scroll for anchor links ───
  const handleAnchorClick = (e, href) => {
    e.preventDefault();
    const target = document.querySelector(href);
    if (!target) return;
    const offset = 72;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
    setNavOpen(false);
  };

  // ─── Mobile nav ───
  const openMobileNav = () => {
    setNavOpen(true);
    document.body.style.overflow = 'hidden';
  };
  const closeMobileNav = () => {
    setNavOpen(false);
    document.body.style.overflow = '';
  };

  // ─── RSVP Form submission ───
  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name')?.trim(),
      phone: formData.get('phone')?.trim(),
      guests: formData.get('guests'),
      attending: formData.get('attending'),
      message: formData.get('message')?.trim(),
    };

    if (!data.name) {
      const el = document.getElementById('guestName');
      if (el) { el.style.animation = 'none'; el.offsetHeight; el.style.animation = 'shakeField 0.4s ease'; }
      return;
    }
    if (!data.attending) {
      const el = document.querySelector('.attendance-options');
      if (el) { el.style.animation = 'none'; el.offsetHeight; el.style.animation = 'shakeField 0.4s ease'; }
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Something went wrong.');
      }
      setSuccess(true);
      launchConfetti();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const launchConfetti = () => {
    const container = document.getElementById('confetti-container');
    if (!container) return;
    const colors = ['#C9A8A8', '#C8A96E', '#E8D5D5', '#FAF7F2', '#A87878', '#E8C87A', '#DDD0C0', '#fff'];
    for (let i = 0; i < 80; i++) {
      setTimeout(() => {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        const x = Math.random() * 100;
        const duration = 2.5 + Math.random() * 2;
        const size = 6 + Math.random() * 8;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const shape = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.cssText = `left:${x}%;width:${size}px;height:${size}px;background:${color};border-radius:${shape};animation:confetti-fall ${duration}s linear forwards;animation-delay:${Math.random() * 0.5}s;opacity:1;`;
        container.appendChild(piece);
        setTimeout(() => piece.remove(), (duration + 0.5) * 1000);
      }, i * 30);
    }
  };

  return (
    <div style={{ opacity: pageVisible ? 1 : 0, transition: 'opacity 0.8s ease' }}>

      {/* ===================== NAVBAR ===================== */}
      <nav className={`navbar ${navScrolled ? 'scrolled' : ''}`} id="navbar">
        <a href="#hero" className="nav-logo" onClick={(e) => handleAnchorClick(e, '#hero')}>F &amp; Y</a>
        <ul className="nav-links">
          <li><a href="#story" onClick={(e) => handleAnchorClick(e, '#story')}>Our Story</a></li>
          <li><a href="#ceremony" onClick={(e) => handleAnchorClick(e, '#ceremony')}>Ceremony</a></li>
          <li><a href="#rsvp" onClick={(e) => handleAnchorClick(e, '#rsvp')}>RSVP</a></li>
        </ul>
        <div className="nav-toggle" id="navToggle" aria-label="Menu" role="button" tabIndex="0"
          onClick={() => navOpen ? closeMobileNav() : openMobileNav()}>
          <span></span><span></span><span></span>
        </div>
      </nav>

      {/* Mobile nav overlay */}
      <div className={`mobile-overlay ${navOpen ? 'active' : ''}`} id="mobileOverlay" onClick={closeMobileNav}></div>

      {/* Mobile nav menu */}
      <div className={`mobile-nav ${navOpen ? 'open' : ''}`} id="mobileNav">
        <ul>
          <li><a href="#story" className="mobile-nav-link" onClick={(e) => handleAnchorClick(e, '#story')}>Our Story</a></li>
          <li><a href="#ceremony" className="mobile-nav-link" onClick={(e) => handleAnchorClick(e, '#ceremony')}>Ceremony</a></li>
          <li><a href="#rsvp" className="mobile-nav-link" onClick={(e) => handleAnchorClick(e, '#rsvp')}>RSVP</a></li>
        </ul>
      </div>

      {/* ===================== HERO ===================== */}
      <section className="hero" id="hero">
        <div className="hero-bg"></div>
        <img className="hero-img" src="/assets/images/hero.jpg" alt="Farida and Yossef"
          onError={(e) => { e.target.style.display = 'none'; }} />
        <div className="hero-overlay"></div>

        {/* Floral SVG corners */}
        <svg className="hero-floral left" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <g fill="none" stroke="#C9A8A8" strokeWidth="1">
            <circle cx="20" cy="180" r="60" strokeOpacity="0.4"/>
            <circle cx="20" cy="180" r="40" strokeOpacity="0.3"/>
            <ellipse cx="60" cy="140" rx="30" ry="50" transform="rotate(-45 60 140)" strokeOpacity="0.3"/>
            <ellipse cx="80" cy="160" rx="25" ry="45" transform="rotate(-20 80 160)" strokeOpacity="0.2"/>
            <ellipse cx="40" cy="120" rx="25" ry="45" transform="rotate(-70 40 120)" strokeOpacity="0.25"/>
            <circle cx="20" cy="180" r="8" fill="#C8A96E" fillOpacity="0.4" stroke="none"/>
            <circle cx="55" cy="110" r="5" fill="#C9A8A8" fillOpacity="0.3" stroke="none"/>
            <circle cx="85" cy="140" r="4" fill="#C8A96E" fillOpacity="0.3" stroke="none"/>
          </g>
        </svg>
        <svg className="hero-floral right" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
          <g fill="none" stroke="#C9A8A8" strokeWidth="1">
            <circle cx="20" cy="180" r="60" strokeOpacity="0.4"/>
            <circle cx="20" cy="180" r="40" strokeOpacity="0.3"/>
            <ellipse cx="60" cy="140" rx="30" ry="50" transform="rotate(-45 60 140)" strokeOpacity="0.3"/>
            <ellipse cx="80" cy="160" rx="25" ry="45" transform="rotate(-20 80 160)" strokeOpacity="0.2"/>
            <ellipse cx="40" cy="120" rx="25" ry="45" transform="rotate(-70 40 120)" strokeOpacity="0.25"/>
            <circle cx="20" cy="180" r="8" fill="#C8A96E" fillOpacity="0.4" stroke="none"/>
            <circle cx="55" cy="110" r="5" fill="#C9A8A8" fillOpacity="0.3" stroke="none"/>
            <circle cx="85" cy="140" r="4" fill="#C8A96E" fillOpacity="0.3" stroke="none"/>
          </g>
        </svg>

        <div className="hero-content">
          <p className="hero-eyebrow">Together with their families</p>
          <h1 className="hero-names">
            Farida
            <span className="ampersand">&amp;</span>
            Yossef
          </h1>
          <div className="hero-date">
            <p>
              <span className="date-highlight">Saturday, the Sixth of June</span>
              &nbsp;·&nbsp; Two Thousand and Twenty-Six
            </p>
          </div>
          <p className="hero-tagline">Request the honour of your presence</p>
          <div className="hero-cta">
            <a href="#rsvp" className="btn btn-primary" id="heroRsvpBtn" onClick={(e) => handleAnchorClick(e, '#rsvp')}>RSVP Now</a>
            <a href="#ceremony" className="btn btn-outline" id="heroDetailsBtn" onClick={(e) => handleAnchorClick(e, '#ceremony')}>View Details</a>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="scroll-indicator" id="scrollIndicator"
          style={{ opacity: navScrolled ? 0 : 1, transition: 'opacity 0.3s' }}
          onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}>
          <div className="scroll-dot"></div>
          <p>Scroll</p>
        </div>
      </section>

      {/* ===================== COUNTDOWN ===================== */}
      <section className="countdown-section" id="countdown">
        <div className="countdown-inner reveal">
          <p className="countdown-label">
            {weddingDayReached
              ? '🎊 Today is the day! Congratulations Farida & Yossef! 🎊'
              : '✦ Counting Down To Forever ✦'}
          </p>
          <div className="countdown-grid">
            <div className="countdown-item">
              <div className="countdown-number">{countdown.days}</div>
              <div className="countdown-unit">Days</div>
            </div>
            <div className="countdown-sep">:</div>
            <div className="countdown-item">
              <div className="countdown-number">{countdown.hours}</div>
              <div className="countdown-unit">Hours</div>
            </div>
            <div className="countdown-sep">:</div>
            <div className="countdown-item">
              <div className="countdown-number">{countdown.minutes}</div>
              <div className="countdown-unit">Minutes</div>
            </div>
            <div className="countdown-sep">:</div>
            <div className="countdown-item">
              <div className="countdown-number">{countdown.seconds}</div>
              <div className="countdown-unit">Seconds</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SAVE THE DATE ===================== */}
      <section className="section save-the-date" id="savethedate">
        <div className="container">
          <div className="std-card reveal">
            <p className="std-pre">✦ &nbsp; You Are Cordially Invited &nbsp; ✦</p>
            <h2 className="std-title display">Save the Date</h2>
            <div className="gold-line"></div>
            <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--warm-gray)', lineHeight: 1.8, maxWidth: 460, margin: '0 auto' }}>
              We joyfully invite you to join us as we begin our journey together as husband and wife.
            </p>
            <div className="std-details">
              <div className="std-detail-item">
                <div className="std-icon">📅</div>
                <span className="std-detail-label">Date</span>
                <span className="std-detail-value">June 6, 2026</span>
              </div>
              <div className="std-detail-item">
                <div className="std-icon">🕖</div>
                <span className="std-detail-label">Time</span>
                <span className="std-detail-value">7:00 PM</span>
              </div>
              <div className="std-detail-item">
                <div className="std-icon">📍</div>
                <span className="std-detail-label">Venue</span>
                <span className="std-detail-value">El Gawhara Hall</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== OUR STORY ===================== */}
      <section className="section story" id="story">
        <div className="container">
          <div className="section-title">
            <span className="display">Our Story</span>
            <h2>A Journey of Love</h2>
          </div>
          <div className="section-divider"><span>✦</span></div>

          <div className="timeline">
            <div className="timeline-item reveal-left">
              <div className="timeline-card">
                <div className="timeline-year">The Beginning</div>
                <div className="timeline-event">First Meeting</div>
                <div className="timeline-desc">The moment our paths crossed — a chance encounter that changed everything.</div>
              </div>
              <div className="timeline-dot"><div className="timeline-dot-inner"></div></div>
              <div className="timeline-empty"></div>
            </div>

            <div className="timeline-item reveal-right">
              <div className="timeline-empty"></div>
              <div className="timeline-dot"><div className="timeline-dot-inner"></div></div>
              <div className="timeline-card">
                <div className="timeline-year">Growing Together</div>
                <div className="timeline-event">First Adventure</div>
                <div className="timeline-desc">We discovered we were better together — every moment an adventure, every memory a treasure.</div>
              </div>
            </div>

            <div className="timeline-item reveal-left">
              <div className="timeline-card">
                <div className="timeline-year">The Big Question</div>
                <div className="timeline-event">The Proposal</div>
                <div className="timeline-desc">Under the stars, with a heart full of love, Yossef asked the most important question — and Farida said yes.</div>
              </div>
              <div className="timeline-dot"><div className="timeline-dot-inner"></div></div>
              <div className="timeline-empty"></div>
            </div>

            <div className="timeline-item reveal-right">
              <div className="timeline-empty"></div>
              <div className="timeline-dot"><div className="timeline-dot-inner"></div></div>
              <div className="timeline-card">
                <div className="timeline-year">June 6, 2026</div>
                <div className="timeline-event">The Wedding Day ✨</div>
                <div className="timeline-desc">And now, we invite you — our dearest family and friends — to witness as we say &quot;I do.&quot;</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== CEREMONY ===================== */}
      <section className="section ceremony" id="ceremony">
        <div className="container">
          <div className="section-title">
            <span className="display">The Celebration</span>
            <h2>Ceremony</h2>
          </div>
          <div className="section-divider"><span>✦</span></div>

          <div className="ceremony-grid">
            <div className="card ceremony-card reveal">
              <span className="ceremony-icon">💍</span>
              <div className="ceremony-type">Ceremony</div>
              <div className="ceremony-name">The Wedding</div>
              <div className="ceremony-detail">
                <strong>Saturday, June 6, 2026</strong>
                {' '}7:00 PM<br/>
                <strong>El Gawhara Hall</strong>
                {' '}Infantry House<br/>
                Cairo, Egypt
              </div>
            </div>
          </div>

          {/* Map placeholder */}
          <div className="map-container reveal">
            <div className="map-placeholder">
              <span>📍</span>
              <p>Venue location will appear here</p>
              <a
                href="https://maps.app.goo.gl/qNriAPqjcYKE4UtZ9?g_st=iw"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
                style={{ fontSize: '0.75rem', padding: '10px 24px', marginTop: 8 }}
                id="mapsLink"
              >Open in Google Maps</a>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== RSVP ===================== */}
      <section className="section rsvp" id="rsvp">

        {/* Floral corners */}
        <svg className="floral-corner top-left" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
          <g fill="none" stroke="#C9A8A8" strokeWidth="1.5">
            <circle cx="0" cy="160" r="80"/><circle cx="0" cy="160" r="55"/>
            <ellipse cx="40" cy="110" rx="30" ry="55" transform="rotate(-40 40 110)"/>
            <ellipse cx="65" cy="135" rx="25" ry="45" transform="rotate(-15 65 135)"/>
            <circle cx="0" cy="160" r="6" fill="#C8A96E" stroke="none"/>
          </g>
        </svg>
        <svg className="floral-corner bottom-right" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
          <g fill="none" stroke="#C8A96E" strokeWidth="1.5">
            <circle cx="0" cy="160" r="80"/><circle cx="0" cy="160" r="55"/>
            <ellipse cx="40" cy="110" rx="30" ry="55" transform="rotate(-40 40 110)"/>
            <ellipse cx="65" cy="135" rx="25" ry="45" transform="rotate(-15 65 135)"/>
            <circle cx="0" cy="160" r="6" fill="#C9A8A8" stroke="none"/>
          </g>
        </svg>

        <div className="container rsvp-inner">
          <div className="section-title">
            <span className="display">Join Us</span>
            <h2>RSVP</h2>
          </div>
          <div className="section-divider"><span>✦</span></div>

          <div className="rsvp-card reveal">

            {/* Success state */}
            {success ? (
              <div className="rsvp-success visible">
                <span className="success-icon">🎉</span>
                <h3>You&apos;re on the list!</h3>
                <p>Thank you for your RSVP! We can&apos;t wait to celebrate with you.<br/>Farida &amp; Yossef 💕</p>
              </div>
            ) : (
              <form id="rsvpForm" onSubmit={handleRsvpSubmit} noValidate>
                <div className="rsvp-intro">
                  <p>
                    Please let us know if you&apos;ll be joining us to celebrate.
                    Kindly respond by <strong>May 20, 2026</strong>.
                  </p>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="guestName">Full Name *</label>
                    <input className="form-input" type="text" id="guestName" name="name"
                      placeholder="Your full name" required autoComplete="name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="guestPhone">Phone Number</label>
                    <input className="form-input" type="tel" id="guestPhone" name="phone"
                      placeholder="+20 xxx xxxx xxxx" autoComplete="tel" />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Will you attend? *</label>
                  <div className="attendance-options">
                    <div className="attend-option">
                      <input type="radio" name="attending" id="attendYes" value="Yes" required />
                      <label htmlFor="attendYes">✓ &nbsp; Joyfully accepts</label>
                    </div>
                    <div className="attend-option">
                      <input type="radio" name="attending" id="attendNo" value="No" />
                      <label htmlFor="attendNo">✗ &nbsp; Regretfully declines</label>
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="guestCount">Number of Guests</label>
                    <select className="form-select" id="guestCount" name="guests" defaultValue="2">
                      <option value="1">1 person (just me)</option>
                      <option value="2">2 people</option>
                      <option value="3">3 people</option>
                      <option value="4">4 people</option>
                      <option value="5">5 people</option>
                      <option value="6+">6 or more</option>
                    </select>
                  </div>
                  <div className="form-group">
                    {/* Spacer */}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="guestMessage">Message to the Couple</label>
                  <textarea className="form-textarea" id="guestMessage" name="message"
                    placeholder="Share your warm wishes with Farida &amp; Yossef…" rows="3"></textarea>
                </div>

                {errorMsg && (
                  <div className="form-error-msg visible" id="formErrorMsg">{errorMsg}</div>
                )}

                <button type="submit" className={`btn btn-primary rsvp-submit ${loading ? 'loading' : ''}`}
                  id="rsvpSubmitBtn" disabled={loading}>
                  <span className="btn-text">Send My RSVP &nbsp; 💌</span>
                  <span className="btn-loader"></span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="footer" id="footer">
        <div className="footer-names display">
          Farida <span className="amp">&amp;</span> Yossef
        </div>
        <div className="footer-date">June 6, 2026</div>
        <div className="footer-divider"></div>
        <p className="footer-copy">Made with ❤️ for our special day</p>
      </footer>

      {/* Confetti container */}
      <div id="confetti-container"></div>

      {/* Inline styles for mobile nav + scroll indicator + shake animation */}
      <style jsx global>{`
        .mobile-nav {
          position: fixed;
          top: 0; right: -100%;
          width: 260px;
          height: 100vh;
          background: white;
          z-index: 1001;
          padding: 80px 40px 40px;
          box-shadow: -10px 0 40px rgba(61,53,53,0.12);
          transition: right 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
          display: flex;
          flex-direction: column;
        }
        .mobile-nav.open { right: 0; }
        .mobile-nav ul { list-style: none; display: flex; flex-direction: column; gap: 28px; }
        .mobile-nav a {
          font-family: var(--font-serif);
          font-size: 1.5rem;
          color: var(--charcoal);
          text-decoration: none;
          display: block;
          transition: color 0.3s;
        }
        .mobile-nav a:hover { color: var(--rose-dark); }
        .mobile-overlay {
          position: fixed; inset: 0;
          background: rgba(61,53,53,0.3);
          z-index: 1000;
          opacity: 0; pointer-events: none;
          transition: opacity 0.3s;
          backdrop-filter: blur(4px);
        }
        .mobile-overlay.active { opacity: 1; pointer-events: all; }
        .scroll-indicator {
          position: absolute; bottom: 32px; left: 50%;
          transform: translateX(-50%);
          display: flex; flex-direction: column;
          align-items: center; gap: 8px;
          animation: fadeIn 1s ease 2s both;
          cursor: pointer;
        }
        .scroll-indicator p {
          font-family: var(--font-sans);
          font-size: 0.65rem; letter-spacing: 0.3em;
          text-transform: uppercase; color: var(--warm-gray);
        }
        .scroll-dot {
          width: 30px; height: 48px;
          border: 1.5px solid var(--rose-light);
          border-radius: 15px;
          position: relative;
        }
        .scroll-dot::after {
          content: '';
          position: absolute;
          top: 6px; left: 50%; transform: translateX(-50%);
          width: 5px; height: 5px;
          background: var(--rose);
          border-radius: 50%;
          animation: scrollBounce 2s ease-in-out infinite;
        }
        @keyframes scrollBounce {
          0%, 100% { top: 6px; opacity: 1; }
          80% { top: 28px; opacity: 0.3; }
        }
        @keyframes shakeField {
          0%, 100% { transform: translateX(0); }
          20%       { transform: translateX(-8px); }
          40%       { transform: translateX(8px); }
          60%       { transform: translateX(-5px); }
          80%       { transform: translateX(5px); }
        }
      `}</style>
    </div>
  );
}
