/**
 * PARTS 5, 6, 7, 9, 10, 11 — DESTINATION CHAMBER UI PANELS, MODALS & INTERACTIONS
 * Renders clean, readable, responsive HTML/CSS portfolio interfaces layered over
 * each lazy-loaded 3D chamber environment — strictly separated from the Three.js code.
 */

import gsap from 'gsap';
import { PROFILE } from '../data/profile.js';
import { SKILLS_DATA, WEAPON_ARTIFACTS } from '../data/skills.js';
import { PROJECTS_DATA } from '../data/projects.js';
import { EDUCATION_DATA } from '../data/education.js';
import { CREDENTIALS_DATA } from '../data/credentials.js';
import { DESTINATIONS, getDestinationById } from '../navigation/destinations.js';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function createPanelsController({
  onBackToKingdom,
  onNavigate,
  onSelectWeapon,
  onDragWeapon,
  onDragWeaponState,
  onShowToast,
  onPlayChime
}) {
  const overlay = document.getElementById('chamber-overlay');
  const scrollHost = document.getElementById('chamber-scroll');
  const contentHost = document.getElementById('chamber-content');
  const chamberTitleEl = document.getElementById('chamber-topbar-title');
  const chamberSubEl = document.getElementById('chamber-topbar-sub');
  const backBtn = document.getElementById('chamber-back-kingdom');
  const prevChamberBtn = document.getElementById('chamber-prev-btn');
  const nextChamberBtn = document.getElementById('chamber-next-btn');

  // Project Detail Modal
  const projectModal = document.getElementById('project-modal');
  const projectModalBody = document.getElementById('project-modal-body');
  const projectModalClose = document.getElementById('project-modal-close');

  let currentChamberId = null;

  backBtn?.addEventListener('click', () => {
    onPlayChime?.('click');
    onBackToKingdom?.();
  });

  function stepChamber(delta) {
    if (!currentChamberId) return;
    const idx = DESTINATIONS.findIndex((d) => d.id === currentChamberId);
    if (idx < 0) return;
    const nextIdx = (idx + delta + DESTINATIONS.length) % DESTINATIONS.length;
    onPlayChime?.('click');
    onNavigate?.(DESTINATIONS[nextIdx].id);
  }

  prevChamberBtn?.addEventListener('click', () => stepChamber(-1));
  nextChamberBtn?.addEventListener('click', () => stepChamber(1));

  function animateChamberCards() {
    if (!contentHost) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = Array.from(contentHost.querySelectorAll('.chamber-reveal'));
    gsap.killTweensOf(items);
    if (reducedMotion) {
      items.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    gsap.fromTo(
      items,
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.48,
        stagger: 0.045,
        ease: 'power3.out',
        clearProps: 'opacity,transform'
      }
    );
  }

  /* =========================================================================
     CHAMBER 1: THE ROYAL ARCHIVES (ABOUT ME)
     ========================================================================= */
  function renderArchives() {
    const p = PROFILE;
    return `
      <div class="chamber-grid chamber-grid--archives">
        <div class="parchment-panel chamber-reveal">
          <p class="chamber-kicker">I &middot; THE ROYAL ARCHIVES &middot; ABOUT ME</p>
          <h2 class="chamber-heading">${escapeHtml(p.about.headline)}</h2>
          <p class="chamber-lead">${escapeHtml(p.about.lead)}</p>

          <div class="archives-pillars">
            ${p.about.pillars
              .map(
                (item) => `
              <article class="archive-pillar">
                <span class="archive-pillar__num">${escapeHtml(item.numeral)}</span>
                <div>
                  <h3 class="archive-pillar__title">${escapeHtml(item.title)}</h3>
                  <p class="archive-pillar__body">${escapeHtml(item.body)}</p>
                </div>
              </article>
            `
              )
              .join('')}
          </div>

          <div class="archives-exp">
            <p class="chamber-kicker">CHRONICLE OF SERVICE &middot; WORK EXPERIENCE</p>
            <div class="exp-list">
              ${p.experience
                .map(
                  (e) => `
                <article class="exp-row">
                  <span class="exp-row__period">${escapeHtml(e.period)}</span>
                  <div>
                    <h3 class="exp-row__title">${escapeHtml(e.role)} &mdash; ${escapeHtml(e.organization)}</h3>
                    <p class="exp-row__desc">${escapeHtml(e.description)}</p>
                  </div>
                </article>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <aside class="ledger-card chamber-reveal">
          <div class="crest-badge">
            <div class="portrait-medallion">
              <img src="${escapeHtml(p.portrait)}" alt="${escapeHtml(p.fullName)} — Web Developer portrait" class="portrait-medallion__img" width="160" height="160" decoding="async">
              <span class="portrait-medallion__sigil" aria-hidden="true" title="House of LEO">
                <svg viewBox="0 0 64 64"><use href="#sigil-lion" /></svg>
              </span>
            </div>
            <p class="crest-badge__house">HOUSE OF LEO</p>
            <p class="crest-badge__name">${escapeHtml(p.fullName)}</p>
            <p class="crest-badge__role">${escapeHtml(p.profession)}</p>
          </div>

          <dl class="facts-ledger">
            <div><dt>Location</dt><dd>${escapeHtml(p.location)}</dd></div>
            <div><dt>Degree</dt><dd>${escapeHtml(p.degreeShort)}</dd></div>
            <div><dt>Languages</dt><dd>${escapeHtml(p.languages)}</dd></div>
            <div><dt>National Seal</dt><dd>${escapeHtml(p.nationalSeal)}</dd></div>
            <div><dt>Phone</dt><dd><a href="tel:${escapeHtml(p.phone)}" class="inline-gold-link">${escapeHtml(p.phone)}</a></dd></div>
            <div><dt>Verified Badges</dt><dd>${CREDENTIALS_DATA.length} Credentials</dd></div>
          </dl>

          <div class="ledger-actions">
            <button type="button" class="realm-btn realm-btn--gold" data-panel-nav="credentials">Enter Hall of Credentials &rarr;</button>
            <button type="button" class="realm-btn realm-btn--outline" data-panel-nav="record">View Royal Resume</button>
          </div>
        </aside>
      </div>
    `;
  }

  /* =========================================================================
     CHAMBER 2: THE ARMORY (SKILLS & 3D FORGED WEAPONS)
     ========================================================================= */
  function renderArmory() {
    const initial = WEAPON_ARTIFACTS.js;
    const weaponBtns = Object.values(WEAPON_ARTIFACTS)
      .map(
        (w) => `
      <button type="button" class="weapon-pill${w.key === 'js' ? ' is-active' : ''}" data-armory-weapon="${w.key}" aria-pressed="${w.key === 'js'}">
        ${escapeHtml(w.code.split('·')[0].trim())}
      </button>
    `
      )
      .join('');

    const skillCards = SKILLS_DATA.map(
      (s) => `
      <article class="skill-card chamber-reveal" data-skill-cat="${s.category}" data-skill-weapon="${s.weaponKey}" tabindex="0" role="button" aria-pressed="false">
        <div class="skill-card__inner">
          <div class="skill-card__face skill-card__front">
            <div class="skill-card__top">
              <span class="skill-rune">${escapeHtml(s.rune)}</span>
              <span class="skill-tier">${escapeHtml(s.tier)}</span>
            </div>
            <h3 class="skill-card__name">${escapeHtml(s.name)}</h3>
            <p class="skill-card__artifact">${escapeHtml(s.artifact)}</p>
            <p class="skill-card__summary">${escapeHtml(s.summary)}</p>
            <span class="skill-card__cue">Inspect 3D Relic &amp; Flip &orarr;</span>
          </div>
          <div class="skill-card__face skill-card__back">
            <span class="skill-rune">${escapeHtml(s.rune)} &middot; APPLIED</span>
            <h4 class="skill-card__back-title">${escapeHtml(s.artifact)}</h4>
            <ul class="skill-card__list">
              ${s.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
            </ul>
            <span class="skill-card__cue">Click to return &olarr;</span>
          </div>
        </div>
      </article>
    `
    ).join('');

    return `
      <div class="armory-layout">
        <div class="armory-forge-hud chamber-reveal">
          <div class="armory-hud-card">
            <p class="chamber-kicker">II &middot; THE ARMORY &middot; LIVE 3D ARTIFACT STAGE</p>
            <p class="armory-hud__code" id="armory-code">${escapeHtml(initial.code)}</p>
            <h2 class="armory-hud__title" id="armory-title">${escapeHtml(initial.weaponName)}</h2>
            <p class="armory-hud__role" id="armory-role">${escapeHtml(initial.realmRole)}</p>
            <p class="armory-hud__desc" id="armory-desc">${escapeHtml(initial.desc)}</p>

            <div class="weapon-pills" role="group" aria-label="Choose 3D forged artifact">${weaponBtns}</div>
            <p class="armory-drag-tip">Drag directly inside the 3D artifact window to orbit the weapon 360&deg;.</p>
          </div>
          <div class="armory-drag-zone" id="armory-drag-zone" role="region" aria-label="Interactive 3D artifact orbit stage">
            <span class="armory-drag-badge">DRAG 360&deg; TO INSPECT 3D ARTIFACT</span>
          </div>
        </div>

        <div class="armory-arsenal-wrap">
          <div class="armory-bar chamber-reveal">
            <div>
              <p class="chamber-kicker">LEGENDARY ARSENAL &middot; VERIFIED TECHNOLOGIES ONLY</p>
              <h3 class="armory-bar__title">Click any card to summon its 3D artifact &amp; inspect</h3>
            </div>
            <div class="filter-pills" role="group" aria-label="Filter skills">
              <button type="button" class="filter-pill is-active" data-skill-filter="all">All</button>
              <button type="button" class="filter-pill" data-skill-filter="core">Core Relics</button>
              <button type="button" class="filter-pill" data-skill-filter="frontend">Design &amp; UX</button>
              <button type="button" class="filter-pill" data-skill-filter="languages">Languages</button>
              <button type="button" class="filter-pill" data-skill-filter="systems">Cloud &amp; Systems</button>
              <button type="button" class="filter-pill" data-skill-filter="tools">Tools</button>
            </div>
          </div>

          <div class="skills-grid" id="armory-skills-grid">${skillCards}</div>
        </div>
      </div>
    `;
  }

  /* =========================================================================
     CHAMBER 3: THE KINGDOMS (PROJECTS)
     ========================================================================= */
  function renderKingdoms() {
    const cards = PROJECTS_DATA.map(
      (proj) => `
      <article class="kingdom-card kingdom-card--${proj.theme} chamber-reveal" data-tilt-card>
        <header class="kingdom-card__top">
          <div>
            <p class="kingdom-card__num">${escapeHtml(proj.numeral)} &middot; ${escapeHtml(proj.territory)}</p>
            <p class="kingdom-card__motto">&ldquo;${escapeHtml(proj.motto)}&rdquo;</p>
          </div>
          <span class="kingdom-card__status">${escapeHtml(proj.status)}</span>
        </header>

        <div class="kingdom-card__media">
          <img src="${escapeHtml(proj.thumbnail)}" alt="${escapeHtml(proj.title)} preview" loading="lazy" decoding="async">
        </div>

        <div class="kingdom-card__body">
          <h3 class="kingdom-card__title">${escapeHtml(proj.title)}</h3>
          <p class="kingdom-card__desc">${escapeHtml(proj.summary)}</p>
          <ul class="tag-list">${proj.tech.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>

          <div class="kingdom-card__actions">
            ${
              proj.liveUrl
                ? `<a href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="realm-btn realm-btn--gold realm-btn--sm">${escapeHtml(proj.liveLabel)} &nearr;</a>`
                : `<button type="button" class="realm-btn realm-btn--gold realm-btn--sm" data-proj-action="${escapeHtml(proj.liveAction)}">${escapeHtml(proj.liveLabel)} &rarr;</button>`
            }
            <button type="button" class="realm-btn realm-btn--outline realm-btn--sm" data-proj-detail="${escapeHtml(proj.id)}">
              Details
            </button>
            ${
              proj.githubUrl
                ? `<a href="${escapeHtml(proj.githubUrl)}" target="_blank" rel="noopener noreferrer" class="realm-btn realm-btn--ghost realm-btn--sm">GitHub &nearr;</a>`
                : `<button type="button" class="realm-btn realm-btn--ghost realm-btn--sm" data-panel-nav="raven">Source on Request</button>`
            }
          </div>
        </div>
      </article>
    `
    ).join('');

    return `
      <div class="chamber-section-head chamber-reveal">
        <p class="chamber-kicker">III &middot; THE KINGDOMS &middot; REAL DEVELOPMENT PROJECTS</p>
        <h2 class="chamber-heading">Sovereign Realms Built in Code</h2>
        <p class="chamber-lead">Each project stands as its own territory &mdash; from the live institutional platform for CPACE Philippines to this interactive 3D developer portfolio.</p>
      </div>
      <div class="kingdoms-grid">${cards}</div>
    `;
  }

  /* =========================================================================
     CHAMBER 5: THE ROYAL ACADEMY (EDUCATION)
     ========================================================================= */
  function renderAcademy() {
    const f = EDUCATION_DATA.featured;
    return `
      <div class="chamber-section-head chamber-reveal">
        <p class="chamber-kicker">V &middot; THE ROYAL ACADEMY &middot; EDUCATION &amp; LINEAGE</p>
        <h2 class="chamber-heading">Academic Formation &amp; National Seal</h2>
        <p class="chamber-lead">Formal IT education and nationally verified TESDA technical competency grounding every system I build.</p>
      </div>

      <div class="academy-grid">
        <article class="academy-hero-card chamber-reveal">
          <div class="academy-hero-card__meta">
            <span class="gold-seal-tag">${escapeHtml(f.period)}</span>
            <span class="ice-seal-tag">${escapeHtml(f.badge)}</span>
          </div>
          <h3 class="academy-hero-card__degree">${escapeHtml(f.degree)}</h3>
          <p class="academy-hero-card__school">${escapeHtml(f.school)}</p>
          <p class="academy-hero-card__desc">${escapeHtml(f.description)}</p>

          <div class="academy-metrics">
            ${f.highlights
              .map(
                (h) => `
              <div class="academy-metric">
                <span>${escapeHtml(h.label)}</span>
                <strong>${escapeHtml(h.value)}</strong>
              </div>
            `
              )
              .join('')}
          </div>
        </article>

        <div class="academy-timeline chamber-reveal">
          ${EDUCATION_DATA.timeline
            .map(
              (item) => `
            <article class="timeline-card">
              <div class="timeline-card__head">
                <span class="timeline-card__period">${escapeHtml(item.period)}</span>
                <span class="timeline-card__tag">${escapeHtml(item.tag)}</span>
              </div>
              <h3 class="timeline-card__title">${escapeHtml(item.title)}</h3>
              <p class="timeline-card__school">${escapeHtml(item.school)}</p>
              ${item.note ? `<p class="timeline-card__note">${escapeHtml(item.note)}</p>` : ''}
            </article>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  /* =========================================================================
     CHAMBER 6: THE ROYAL RECORD CHAMBER (RESUME)
     ========================================================================= */
  function renderRecord() {
    const p = PROFILE;
    return `
      <div class="record-layout">
        <div class="scroll-decree chamber-reveal">
          <span class="scroll-decree__rod scroll-decree__rod--top" aria-hidden="true"></span>
          <div class="scroll-decree__body">
            <div class="record-header-row">
              <div class="portrait-medallion portrait-medallion--sm">
                <img src="${escapeHtml(p.portrait)}" alt="${escapeHtml(p.fullName)}" class="portrait-medallion__img" width="84" height="84" decoding="async">
              </div>
              <div>
                <p class="chamber-kicker">VI &middot; THE ROYAL RECORD CHAMBER &middot; OFFICIAL CURRICULUM VITAE</p>
                <h2 class="chamber-heading">${escapeHtml(p.fullName)} (${escapeHtml(p.moniker)})</h2>
                <p class="chamber-lead">Aspiring Web Developer &amp; UI/UX Designer &middot; BSIT Student (Expected 2027) &middot; TESDA CSS NC II Passer &middot; ${CREDENTIALS_DATA.length} Verified Certifications.</p>
              </div>
            </div>

            <div class="record-cta-row">
              <a href="${escapeHtml(p.resumePdf)}" download="leo-resume.pdf" class="realm-btn realm-btn--gold">
                Download Resume (PDF) &darr;
              </a>
              <a href="${escapeHtml(p.resumePdf)}" target="_blank" rel="noopener noreferrer" class="realm-btn realm-btn--outline">
                Open Full PDF &nearr;
              </a>
              <button type="button" class="realm-btn realm-btn--ghost" data-panel-nav="credentials">
                Inspect ${CREDENTIALS_DATA.length} Credentials &rarr;
              </button>
            </div>

            <div class="resume-summary-grid">
              <section class="resume-block">
                <h3>Contact &amp; Profiles</h3>
                <p><strong>Phone:</strong> <a href="tel:${escapeHtml(p.phone)}" class="inline-gold-link">${escapeHtml(p.phone)}</a></p>
                <p><strong>Email:</strong> <a href="mailto:${escapeHtml(p.email)}" class="inline-gold-link">${escapeHtml(p.email)}</a></p>
                <p><strong>GitHub:</strong> <a href="${escapeHtml(p.githubUrl)}" target="_blank" rel="noopener noreferrer" class="inline-gold-link">github.com/Leon1Lz &nearr;</a></p>
                <p><strong>LinkedIn:</strong> <a href="${escapeHtml(p.linkedinUrl)}" target="_blank" rel="noopener noreferrer" class="inline-gold-link">Kart Leonil Mendoza &nearr;</a></p>
                <p><strong>Credly:</strong> <a href="${escapeHtml(p.credlyUrl)}" target="_blank" rel="noopener noreferrer" class="inline-gold-link">credly.com/users/kart-tena &nearr;</a></p>
              </section>

              <section class="resume-block">
                <h3>Education</h3>
                <p><strong>BS in Information Technology</strong> &mdash; Laguna State Polytechnic University &ndash; San Pablo City (2023 &ndash; Present, Expected 2027)</p>
                <p><strong>Senior High School (TVL-ICT)</strong> &mdash; Plaridel Integrated National High School (2021 &ndash; 2023)</p>
                <p><strong>Junior High School</strong> &mdash; Plaridel Integrated National High School (2017 &ndash; 2021)</p>
                <p><strong>Elementary</strong> &mdash; Nagcarlan Adventist Elementary School (2011 &ndash; 2017)</p>
              </section>

              <section class="resume-block">
                <h3>Tools, Platforms &amp; Core Tech</h3>
                <p><strong>Development:</strong> HTML, CSS, JavaScript, C#, Python Standard Library, UI/UX Design</p>
                <p><strong>Tools &amp; Platforms:</strong> Visual Studio Code, Cisco Packet Tracer, AWS, GitHub, Microsoft Word, Microsoft Excel, Google Docs, Google Sheets</p>
                <p><strong>Languages:</strong> ${escapeHtml(p.languages)} &middot; <strong>Seal:</strong> TESDA CSS NC II</p>
              </section>

              <section class="resume-block">
                <h3>Projects, Service &amp; Credentials</h3>
                <p><strong>Projects:</strong> <a href="https://cpaceph.com" target="_blank" rel="noopener noreferrer" class="inline-gold-link">CPACE Philippines Website (cpaceph.com) &nearr;</a>, Personal Website</p>
                <p><strong>Work Experience:</strong> Proctor &mdash; CPACE PHILIPPINES (2024&ndash;Present), Proctor &mdash; HREAP (2024&ndash;Present), Part-Time Barista &mdash; HappyTailsPGC (2024&ndash;2025)</p>
                <p><strong>Certifications:</strong> ${CREDENTIALS_DATA.length} verified records across Certiport, TESDA, Cisco, IBM SkillsBuild, and Cursa.</p>
              </section>
            </div>
          </div>
          <span class="scroll-decree__rod scroll-decree__rod--bottom" aria-hidden="true"></span>
        </div>
      </div>
    `;
  }

  /* =========================================================================
     CHAMBER 7: THE RAVEN CHAMBER (CONTACT)
     ========================================================================= */
  function renderRaven() {
    const p = PROFILE;
    return `
      <div class="raven-grid">
        <div class="raven-info chamber-reveal">
          <p class="chamber-kicker">VII &middot; THE RAVEN CHAMBER &middot; SEND A RAVEN</p>
          <h2 class="chamber-heading">Every Great Alliance Begins With a Message.</h2>
          <p class="chamber-lead">
            Open to web development internships, UI/UX collaborations, freelance website projects, and technical alliances.
            Send a message below or connect directly through my verified channels.
          </p>

          <div class="social-ledger">
            ${p.socials
              .filter((s) => Boolean(s.url))
              .map(
                (s) => `
              <a href="${escapeHtml(s.url)}" ${s.url.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''} class="social-row">
                <span class="social-row__label">${escapeHtml(s.label)}</span>
                <span class="social-row__val">${escapeHtml(s.value)} &nearr;</span>
              </a>
            `
              )
              .join('')}
          </div>
        </div>

        <form class="raven-form chamber-reveal" id="raven-contact-form" novalidate>
          <!-- Hidden anti-spam honeypot field -->
          <input type="text" name="_honey" id="raven-honey" class="raven-honey" tabindex="-1" autocomplete="off" aria-hidden="true">

          <div class="form-field">
            <label for="raven-name">Your Name</label>
            <input id="raven-name" name="name" type="text" required maxlength="100" autocomplete="name" placeholder="Lord / Lady / Recruiter Name">
            <span class="field-error" id="err-name" role="alert"></span>
          </div>

          <div class="form-field">
            <label for="raven-email">Email Address</label>
            <input id="raven-email" name="email" type="email" required maxlength="254" autocomplete="email" placeholder="name@organization.com">
            <span class="field-error" id="err-email" role="alert"></span>
          </div>

          <div class="form-field">
            <label for="raven-subject">Subject</label>
            <input id="raven-subject" name="subject" type="text" required maxlength="140" autocomplete="off" placeholder="Internship, Web Project, or Collaboration">
            <span class="field-error" id="err-subject" role="alert"></span>
          </div>

          <div class="form-field">
            <div class="form-field__label-row">
              <label for="raven-message">Message</label>
              <span class="field-counter" id="raven-msg-count">0 / 2000</span>
            </div>
            <textarea id="raven-message" name="message" rows="4" required maxlength="2000" placeholder="Tell me about your project, team, or opportunity…"></textarea>
            <span class="field-error" id="err-message" role="alert"></span>
          </div>

          <div class="raven-form__actions">
            <button type="submit" class="realm-btn realm-btn--gold" id="raven-submit-btn">
              <span>Send Message &rarr;</span>
            </button>
          </div>

          <div class="raven-status" id="raven-status" role="status" aria-live="polite" hidden></div>
        </form>
      </div>
    `;
  }

  /* =========================================================================
     INTERACTIVE BINDINGS PER CHAMBER
     ========================================================================= */
  function bindChamberInteractions(chamberId) {
    // Quick internal nav links
    contentHost.querySelectorAll('[data-panel-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onPlayChime?.('click');
        onNavigate?.(btn.dataset.panelNav);
      });
    });

    // Armory Weapon Selector, Skill Card 3D Flip & Filter
    if (chamberId === 'armory') {
      const codeEl = document.getElementById('armory-code');
      const titleEl = document.getElementById('armory-title');
      const roleEl = document.getElementById('armory-role');
      const descEl = document.getElementById('armory-desc');
      const weaponBtns = Array.from(contentHost.querySelectorAll('[data-armory-weapon]'));

      const activateWeapon = (key) => {
        const spec = WEAPON_ARTIFACTS[key] || WEAPON_ARTIFACTS.js;
        onSelectWeapon?.(spec.key);
        onPlayChime?.('click');
        if (codeEl) codeEl.textContent = spec.code;
        if (titleEl) titleEl.textContent = spec.weaponName;
        if (roleEl) roleEl.textContent = spec.realmRole;
        if (descEl) descEl.textContent = spec.desc;
        weaponBtns.forEach((b) => {
          const active = b.dataset.armoryWeapon === spec.key;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
      };

      weaponBtns.forEach((b) => b.addEventListener('click', () => activateWeapon(b.dataset.armoryWeapon)));

      // Interactive 360° Drag Zone directly over the live 3D weapon
      const dragZone = document.getElementById('armory-drag-zone');
      if (dragZone) {
        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        dragZone.addEventListener('pointerdown', (e) => {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          dragZone.classList.add('is-dragging');
          dragZone.setPointerCapture?.(e.pointerId);
          onDragWeaponState?.(true);
        });
        dragZone.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          onDragWeapon?.(dx, dy);
        });
        const endDrag = () => {
          if (!dragging) return;
          dragging = false;
          dragZone.classList.remove('is-dragging');
          onDragWeaponState?.(false);
        };
        dragZone.addEventListener('pointerup', endDrag);
        dragZone.addEventListener('pointercancel', endDrag);
      }

      const skillCards = Array.from(contentHost.querySelectorAll('.skill-card'));
      skillCards.forEach((card) => {
        const toggleFlip = () => {
          const flipped = card.classList.toggle('is-flipped');
          card.setAttribute('aria-pressed', String(flipped));
          if (card.dataset.skillWeapon) activateWeapon(card.dataset.skillWeapon);
        };
        card.addEventListener('click', toggleFlip);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFlip();
          }
        });
      });

      const filterBtns = Array.from(contentHost.querySelectorAll('[data-skill-filter]'));
      filterBtns.forEach((fb) => {
        fb.addEventListener('click', () => {
          const cat = fb.dataset.skillFilter;
          filterBtns.forEach((b) => b.classList.toggle('is-active', b === fb));
          skillCards.forEach((card) => {
            card.hidden = cat !== 'all' && card.dataset.skillCat !== cat;
          });
        });
      });
    }

    // Kingdoms 3D Card Tilt, Project Detail Modal & Actions
    if (chamberId === 'kingdoms') {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reducedMotion) {
        contentHost.querySelectorAll('[data-tilt-card]').forEach((card) => {
          card.addEventListener('pointermove', (e) => {
            const rect = card.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 7).toFixed(2)}deg) translateY(-4px)`;
          });
          card.addEventListener('pointerleave', () => {
            card.style.transform = '';
          });
        });
      }

      contentHost.querySelectorAll('[data-proj-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.projAction || '';
          onPlayChime?.('click');
          if (act.startsWith('navigate:')) {
            onNavigate?.(act.replace('navigate:', ''));
          }
        });
      });

      contentHost.querySelectorAll('[data-proj-detail]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const proj = PROJECTS_DATA.find((p) => p.id === btn.dataset.projDetail);
          if (proj) openProjectModal(proj);
        });
      });
    }

    // Raven Contact Form (Live Error Clearing, Autofill-Safe Validation & Real Email Delivery)
    if (chamberId === 'raven') {
      const form = document.getElementById('raven-contact-form');
      const statusBox = document.getElementById('raven-status');
      const submitBtn = document.getElementById('raven-submit-btn');
      const nameEl = document.getElementById('raven-name');
      const emailEl = document.getElementById('raven-email');
      const subjEl = document.getElementById('raven-subject');
      const msgEl = document.getElementById('raven-message');
      const honeyEl = document.getElementById('raven-honey');
      const msgCountEl = document.getElementById('raven-msg-count');
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      let isSending = false;

      const setFieldError = (inputEl, errId, msg) => {
        const errEl = document.getElementById(errId);
        if (errEl) errEl.textContent = msg;
        if (inputEl) {
          inputEl.classList.toggle('is-invalid', Boolean(msg));
          inputEl.setAttribute('aria-invalid', msg ? 'true' : 'false');
        }
      };

      const validateSingleField = (inputEl) => {
        if (!inputEl) return true;
        const val = inputEl.value.trim();
        if (inputEl === nameEl) {
          const ok = val.length >= 2;
          setFieldError(nameEl, 'err-name', ok ? '' : 'Please enter your name (at least 2 characters).');
          return ok;
        }
        if (inputEl === emailEl) {
          const ok = emailRegex.test(val);
          setFieldError(emailEl, 'err-email', ok ? '' : 'Please enter a valid email address.');
          return ok;
        }
        if (inputEl === subjEl) {
          const ok = val.length >= 2;
          setFieldError(subjEl, 'err-subject', ok ? '' : 'Please provide a brief subject.');
          return ok;
        }
        if (inputEl === msgEl) {
          const ok = val.length >= 10;
          setFieldError(msgEl, 'err-message', ok ? '' : 'Please write at least 10 characters in your message.');
          return ok;
        }
        return true;
      };

      const updateCounter = () => {
        if (msgCountEl && msgEl) {
          msgCountEl.textContent = `${msgEl.value.length} / 2000`;
        }
      };

      // Clear stale validation errors immediately as the user types OR Chrome autofills
      [nameEl, emailEl, subjEl, msgEl].forEach((inputEl) => {
        const onEdit = () => {
          if (inputEl === msgEl) updateCounter();
          if (inputEl.classList.contains('is-invalid')) {
            validateSingleField(inputEl);
          } else {
            const errId = inputEl.id.replace('raven-', 'err-');
            const errEl = document.getElementById(errId);
            if (errEl && errEl.textContent) validateSingleField(inputEl);
          }
          if (statusBox && statusBox.classList.contains('is-error')) {
            statusBox.hidden = true;
          }
        };
        inputEl?.addEventListener('input', onEdit);
        inputEl?.addEventListener('change', onEdit);
      });
      updateCounter();

      const showFallbackLinks = (statusKind, leadHtml, { name, email, subject, message }) => {
        const mailtoUrl = `mailto:${encodeURIComponent(PROFILE.email)}?subject=${encodeURIComponent(`[Portfolio] ${subject}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
        const plainDraft = `To: ${PROFILE.email}\nSubject: [Portfolio] ${subject}\nFrom: ${name} (${email})\n\n${message}`;
        statusBox.hidden = false;
        statusBox.className = `raven-status ${statusKind}`;
        statusBox.innerHTML = `
          <p>${leadHtml}</p>
          <div class="raven-fallback-btns">
            <a href="${mailtoUrl}" class="realm-btn realm-btn--gold realm-btn--sm">Open Email App &nearr;</a>
            <button type="button" class="realm-btn realm-btn--outline realm-btn--sm" id="raven-copy-draft">Copy Draft</button>
          </div>
        `;
        document.getElementById('raven-copy-draft')?.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(plainDraft);
            onShowToast?.('Message draft copied to clipboard');
          } catch {
            onShowToast?.('Clipboard unavailable — please use Open Email App');
          }
        });
      };

      form?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isSending) return;

        // Silent honeypot check against automated bots
        if (honeyEl && honeyEl.value.trim()) {
          form.reset();
          updateCounter();
          return;
        }

        const name = nameEl.value.trim();
        const email = emailEl.value.trim();
        const subject = subjEl.value.trim();
        const message = msgEl.value.trim();

        const okName = validateSingleField(nameEl);
        const okEmail = validateSingleField(emailEl);
        const okSubj = validateSingleField(subjEl);
        const okMsg = validateSingleField(msgEl);

        if (!okName || !okEmail || !okSubj || !okMsg) {
          statusBox.hidden = false;
          statusBox.className = 'raven-status is-error';
          statusBox.textContent = 'Please review the highlighted fields before sending your message.';
          const firstBad = [nameEl, emailEl, subjEl, msgEl].find((el) => el?.classList.contains('is-invalid'));
          firstBad?.focus();
          return;
        }

        if (!PROFILE.formEndpoint) {
          showFallbackLinks(
            'is-notice',
            '<strong>No email endpoint is configured.</strong> Send your validated message directly via your email client or copy the draft:',
            { name, email, subject, message }
          );
          return;
        }

        isSending = true;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Sending Email&hellip;</span>';
        statusBox.hidden = true;

        try {
          const isFormSubmit = PROFILE.formEndpoint.includes('formsubmit.co');
          const payload = isFormSubmit
            ? {
                name,
                email,
                subject,
                message,
                _subject: `[LEO Portfolio] ${subject}`,
                _replyto: email,
                _template: 'table',
                _captcha: 'false',
                _honey: ''
              }
            : { name, email, subject, message };

          const res = await fetch(PROFILE.formEndpoint, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json'
            },
            body: JSON.stringify(payload)
          });

          const data = await res.json().catch(() => ({}));
          const serverMsg = String(data?.message || '');

          // Handle FormSubmit one-time Gmail activation honestly (never pretend it already delivered!)
          if (/activat/i.test(serverMsg) || /confirm/i.test(serverMsg)) {
            statusBox.hidden = false;
            statusBox.className = 'raven-status is-notice';
            statusBox.innerHTML = `
              <p><strong>One-time activation required:</strong> FormSubmit just sent an activation link to <strong>${escapeHtml(PROFILE.email)}</strong>. Open your Gmail (check Spam/Promotions too), click <em>Activate Form</em>, then click <strong>Send Message</strong> once more to deliver straight to your inbox.</p>
            `;
            onShowToast?.('Activation email sent to karttena08@gmail.com');
            return;
          }

          const delivered =
            res.ok &&
            (!isFormSubmit || data?.success === true || data?.success === 'true');

          if (!delivered) {
            throw new Error(serverMsg || `Server responded with status ${res.status}`);
          }

          form.reset();
          updateCounter();
          [nameEl, emailEl, subjEl, msgEl].forEach((el) => {
            const errId = el.id.replace('raven-', 'err-');
            setFieldError(el, errId, '');
          });
          statusBox.hidden = false;
          statusBox.className = 'raven-status is-success';
          statusBox.textContent = `Message sent! Your email has been delivered to ${PROFILE.email}. Thank you for reaching out.`;
          onShowToast?.('Email sent successfully');
          onPlayChime?.('arrive');
        } catch (err) {
          showFallbackLinks(
            'is-error',
            `<strong>Email delivery could not be completed right now</strong> (${escapeHtml(err?.message || 'network issue')}). You can send directly via your email app or copy your message below:`,
            { name, email, subject, message }
          );
        } finally {
          isSending = false;
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Send Message &rarr;</span>';
        }
      });
    }
  }

  /* =========================================================================
     PROJECT DETAIL MODAL
     ========================================================================= */
  function openProjectModal(proj) {
    if (!projectModal || !projectModalBody) return;
    const primaryBtn = proj.liveUrl
      ? `<a href="${escapeHtml(proj.liveUrl)}" target="_blank" rel="noopener noreferrer" class="realm-btn realm-btn--gold">${escapeHtml(proj.liveLabel)} &nearr;</a>`
      : `<button type="button" class="realm-btn realm-btn--gold" id="modal-proj-live">${escapeHtml(proj.liveLabel)} &rarr;</button>`;

    projectModalBody.innerHTML = `
      <p class="chamber-kicker">${escapeHtml(proj.numeral)} &middot; ${escapeHtml(proj.territory)} &middot; ${escapeHtml(proj.status)}</p>
      <h2 class="modal-title">${escapeHtml(proj.title)}</h2>
      <div class="modal-media"><img src="${escapeHtml(proj.thumbnail)}" alt="${escapeHtml(proj.title)}"></div>
      <p class="modal-desc">${escapeHtml(proj.summary)}</p>
      <ul class="modal-bullets">${proj.details.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
      <ul class="tag-list">${proj.tech.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
      <div class="modal-actions">
        ${primaryBtn}
        ${
          proj.githubUrl
            ? `<a href="${escapeHtml(proj.githubUrl)}" target="_blank" rel="noopener noreferrer" class="realm-btn realm-btn--outline">GitHub Profile &nearr;</a>`
            : `<button type="button" class="realm-btn realm-btn--outline" id="modal-proj-source">Request Source via Contact &rarr;</button>`
        }
      </div>
    `;
    document.getElementById('modal-proj-live')?.addEventListener('click', () => {
      closeModals();
      if (proj.liveAction.startsWith('navigate:')) onNavigate?.(proj.liveAction.replace('navigate:', ''));
    });
    document.getElementById('modal-proj-source')?.addEventListener('click', () => {
      closeModals();
      onNavigate?.('raven');
    });
    projectModal.hidden = false;
    projectModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => projectModal.classList.add('is-open'));
  }

  function closeModals() {
    if (!projectModal || projectModal.hidden) return;
    projectModal.classList.remove('is-open');
    projectModal.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => {
      if (!projectModal.classList.contains('is-open')) projectModal.hidden = true;
    }, 220);
  }

  projectModalClose?.addEventListener('click', closeModals);
  projectModal?.addEventListener('click', (e) => { if (e.target === projectModal) closeModals(); });

  /* =========================================================================
     PUBLIC CHAMBER OPEN / CLOSE API
     ========================================================================= */
  const RENDERERS = {
    archives: renderArchives,
    armory: renderArmory,
    kingdoms: renderKingdoms,
    academy: renderAcademy,
    record: renderRecord,
    raven: renderRaven
  };

  function openChamber(chamberId) {
    const dest = getDestinationById(chamberId);
    const renderFn = RENDERERS[chamberId];
    if (!overlay || !contentHost || !dest || !renderFn) return;

    currentChamberId = chamberId;
    overlay.dataset.chamber = chamberId;
    if (chamberTitleEl) chamberTitleEl.textContent = `${dest.numeral} · ${dest.title}`;
    if (chamberSubEl) chamberSubEl.textContent = dest.subtitle;

    contentHost.innerHTML = renderFn();
    bindChamberInteractions(chamberId);

    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    if (scrollHost) scrollHost.scrollTop = 0;

    requestAnimationFrame(() => {
      overlay.classList.add('is-open');
      animateChamberCards();
    });
  }

  function closeChamber() {
    closeModals();
    currentChamberId = null;
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    window.setTimeout(() => {
      if (!overlay.classList.contains('is-open')) overlay.hidden = true;
    }, 240);
  }

  function hasOpenModal() {
    return Boolean(projectModal && !projectModal.hidden);
  }

  return {
    openChamber,
    closeChamber,
    closeModals,
    hasOpenModal
  };
}
