import { t } from "../utils/i18n.js";
import { apiFetch } from "../utils/api.js";

/**
 * Top 5 University Tenants (NSU, DU, AIUB, BRAC, IUB)
 */
export const TOP_UNIVERSITIES = [
  {
    name: "North South University",
    slug: "nsu",
    display_code: "NSU",
    email_domain: "northsouth.edu",
    primary_color: "#0d9488",
    is_active: true,
    corridors: [
      "Kuril / Bashundhara Gate ↔ NSU Campus",
      "Mirpur 10 / Agargaon ↔ Bashundhara R/A",
      "Uttara (Sector 3/7) ↔ NSU Bashundhara",
      "Badda / Rampura ↔ NSU Campus",
    ],
  },
  {
    name: "University of Dhaka",
    slug: "du",
    display_code: "DU",
    email_domain: "du.ac.bd",
    primary_color: "#dc2626",
    is_active: true,
    corridors: [
      "Mirpur 10 / Kazipara ↔ DU Curzon Hall / TSC",
      "Uttara / Mohakhali ↔ Nilkhet / DU Campus",
      "Dhanmondi / Science Lab ↔ TSC",
      "Old Dhaka / Chankharpul ↔ DU Campus",
    ],
  },
  {
    name: "American International University-Bangladesh",
    slug: "aiub",
    display_code: "AIUB",
    email_domain: "aiub.edu",
    primary_color: "#3b82f6",
    is_active: true,
    corridors: [
      "Kuril Flyover / Bishwa Road ↔ AIUB Campus",
      "Mirpur (10, 1, 2) ↔ Kuratoli / AIUB",
      "Uttara / Airport Road ↔ AIUB Permanent Campus",
      "Banani / Mohakhali ↔ AIUB Campus",
    ],
  },
  {
    name: "BRAC University",
    slug: "bracu",
    display_code: "BRAC",
    email_domain: "g.bracu.ac.bd",
    primary_color: "#0284c7",
    is_active: true,
    corridors: [
      "Rampura / Hatirjheel ↔ BRACU Merul Badda",
      "Dhanmondi / Farmgate ↔ BRACU Campus",
      "Uttara / Airport ↔ Merul Badda",
      "Badda Link Road / Gulshan 1 ↔ BRACU Campus",
    ],
  },
  {
    name: "Independent University, Bangladesh",
    slug: "iub",
    display_code: "IUB",
    email_domain: "iub.edu.bd",
    primary_color: "#7c3aed",
    is_active: true,
    corridors: [
      "Kuril / 300 Feet Road ↔ IUB Campus",
      "Mirpur 10 / Shewrapara ↔ Bashundhara R/A",
      "Uttara (Azampur / Rajlakshmi) ↔ IUB Campus",
      "Mohakhali / Banani ↔ Bashundhara R/A",
    ],
  },
];

function renderUniversityCard(u) {
  const code = u.display_code || (u.slug === "bracu" ? "BRAC" : u.slug.toUpperCase());
  const corridors = u.corridors && u.corridors.length > 0 ? u.corridors : [
    t("uni_corridor1"),
    t("uni_corridor2"),
    t("uni_corridor3"),
    t("uni_corridor4"),
  ];

  return `
    <div class="card" style="border: 2px solid ${u.primary_color || "var(--primary)"}; position: relative; overflow: hidden; border-radius: var(--radius-xl, 1.25rem);">
      <div style="position: absolute; top: 1.25rem; right: 1.25rem;">
        <span class="badge badge-live">${u.is_active ? t("uni_active_badge") : t("uni_upcoming_badge")}</span>
      </div>

      <div style="display: flex; align-items: center; gap: 1.25rem; margin-bottom: 1.5rem;">
        <div style="width: 58px; height: 58px; border-radius: var(--radius-md); background: ${u.primary_color || "var(--primary)"}; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 800; font-size: 1.2rem; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15); flex-shrink: 0;">
          ${code}
        </div>
        <div>
          <h3 style="font-size: 1.35rem; margin-bottom: 0.2rem; font-weight: 700;">${u.name}</h3>
          <div style="font-size: 0.85rem; color: var(--text-muted);">
            ${t("uni_slug_label")} <code>${u.slug}</code> &bull; ${t("uni_domain_label")} <code>@${u.email_domain}</code>
          </div>
        </div>
      </div>

      <p style="font-size: 0.95rem; margin-bottom: 1.25rem; color: var(--text-muted); line-height: 1.6;">
        ${t("uni_tenant_dynamic_desc", { domain: u.email_domain })}
      </p>

      <div style="background-color: var(--bg-subtle); padding: 1rem 1.25rem; border-radius: var(--radius-md); margin-bottom: 1.5rem; border: 1px solid var(--border-subtle);">
        <div style="font-weight: 700; font-size: 0.88rem; color: var(--text-main); margin-bottom: 0.5rem;">${t("uni_corridors_title")}</div>
        <ul style="font-size: 0.88rem; color: var(--text-muted); padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.35rem;">
          ${corridors.map((c) => `<li>${c}</li>`).join("")}
        </ul>
      </div>

      <div style="display: flex; gap: 0.75rem; align-items: center; flex-wrap: wrap;">
        <a href="#/register" class="btn btn-primary btn-sm" style="font-weight: 700;">${t("uni_btn_signup", { domain: u.email_domain })}</a>
        <a href="#/contact" class="btn btn-outline btn-sm">${t("uni_btn_support")}</a>
      </div>
    </div>
  `;
}

/**
 * Universities Page View (Fully Bilingual, Modern & Comprehensive)
 * Fetches dynamic universities from backend API (/api/v1/universities)
 */
export function renderUniversitiesPage() {
  return `
    <!-- HEADER / HERO -->
    <section class="uni-hero-section" style="padding: 2.25rem 0 1.75rem;">
      <div class="container text-center" style="max-width: 680px;">
        <span class="uni-hero-badge">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"></path>
            <path d="M6 12v5c3 3 9 3 12 0v-5"></path>
          </svg>
          ${t("uni_badge")}
        </span>
        <h1 class="uni-hero-title" style="margin-bottom: 0.4rem;">${t("uni_title")}</h1>
        <p class="uni-hero-desc" style="margin-bottom: 0;">
          Active university ride-sharing networks.
        </p>
      </div>
    </section>

    <!-- LIVE TENANTS CONTAINER (Existing Core Section) -->
    <section class="uni-tenants-section">
      <div class="container">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem;">
          <div>
            <h2 style="font-size: 1.75rem; font-weight: 800; color: var(--text-main); margin-bottom: 0.25rem;">${t("uni_tenants_title")}</h2>
            <p style="font-size: 0.95rem; color: var(--text-muted);">${t("uni_tenants_desc")}</p>
          </div>
          <div id="uni-status-indicator" class="badge badge-live">
            <span class="pulse-dot"></span>
            <span>${t("uni_tenants_online", { count: TOP_UNIVERSITIES.length, plural: "s" })}</span>
          </div>
        </div>

        <!-- Dynamic University Cards Grid (Top 5: NSU, DU, AIUB, BRAC, IUB) -->
        <div id="universities-grid" class="grid grid-2">
          ${TOP_UNIVERSITIES.map(renderUniversityCard).join("")}
        </div>
      </div>
    </section>

    <!-- 2. HOW A UNIVERSITY JOINS (3 Cards Grid 1fr 1fr 1fr) -->
    <section class="uni-join-section" style="padding: 2.5rem 0;">
      <div class="container">
        <div class="text-center" style="max-width: 560px; margin: 0 auto 1.75rem auto;">
          <span class="uni-hero-badge">${t("uni_join_badge")}</span>
          <h2 style="font-size: clamp(1.45rem, 2.5vw, 1.85rem); font-weight: 800; color: var(--text-main); margin-bottom: 0.35rem;">
            ${t("uni_join_title")}
          </h2>
          <p style="color: var(--text-muted); font-size: 0.92rem; margin: 0;">
            Simple 3-step university onboarding.
          </p>
        </div>

        <div class="uni-join-grid">
          <!-- Step 1: Connect -->
          <div class="uni-join-card" style="padding: 1.25rem;">
            <span class="uni-join-step-badge">STEP 01</span>
            <div class="uni-join-iconbox"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg></div>
            <h3 class="uni-join-title">${t("uni_join_step1_title")}</h3>
            <p class="uni-join-desc" style="font-size: 0.85rem;">Submit your university &amp; admin details.</p>
          </div>

          <!-- Step 2: Verify -->
          <div class="uni-join-card" style="padding: 1.25rem;">
            <span class="uni-join-step-badge" style="background: rgba(245, 158, 11, 0.12); color: #d97706;">STEP 02</span>
            <div class="uni-join-iconbox"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg></div>
            <h3 class="uni-join-title">${t("uni_join_step2_title")}</h3>
            <p class="uni-join-desc" style="font-size: 0.85rem;">Super Admin verifies and activates your domain.</p>
          </div>

          <!-- Step 3: Launch -->
          <div class="uni-join-card" style="padding: 1.25rem;">
            <span class="uni-join-step-badge" style="background: rgba(56, 182, 255, 0.12); color: #38b6ff;">STEP 03</span>
            <div class="uni-join-iconbox"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path></svg></div>
            <h3 class="uni-join-title">${t("uni_join_step3_title")}</h3>
            <p class="uni-join-desc" style="font-size: 0.85rem;">Log in and launch campus ride-sharing.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 7. UNIVERSITY ONBOARDING REQUEST SECTION (Button + Smooth Slide-Up Form) -->
    <style>
      @keyframes uniBackdropFade {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes uniModalFloatUp {
        0% {
          opacity: 0;
          transform: translateY(70vh) scale(0.97);
        }
        100% {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
      .uni-onboarding-overlay {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(15, 23, 42, 0.58);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        display: none;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        overflow-y: auto;
      }
      .uni-onboarding-overlay.is-open {
        display: flex;
        animation: uniBackdropFade 0.25s ease forwards;
      }
      .uni-onboarding-dialog {
        width: 100%;
        max-width: 660px;
        max-height: 92vh;
        overflow-y: auto;
        text-align: left;
      }
      .uni-onboarding-overlay.is-open .uni-onboarding-dialog {
        animation: uniModalFloatUp 0.42s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      .uni-domain-input-wrap {
        display: flex;
        align-items: center;
        border: 1px solid var(--border-subtle, #cbd5e1);
        border-radius: 0.5rem;
        overflow: hidden;
        background: var(--bg-card, #ffffff);
      }
      .uni-domain-prefix {
        padding: 0.42rem 0.65rem;
        background: var(--bg-subtle, #f8fafc);
        color: var(--text-muted, #64748b);
        font-weight: 700;
        border-right: 1px solid var(--border-subtle, #cbd5e1);
        font-size: 0.82rem;
      }
      .uni-domain-input-wrap input {
        border: none !important;
        box-shadow: none !important;
        flex: 1;
      }
      .uni-pw-wrap {
        position: relative;
        display: flex;
        align-items: center;
      }
      .uni-pw-toggle {
        position: absolute;
        right: 0.5rem;
        background: transparent;
        border: none;
        cursor: pointer;
        color: var(--text-muted, #64748b);
        display: flex;
        align-items: center;
        padding: 0.2rem;
      }
      .uni-compact-form .form-label {
        font-size: 0.78rem;
        font-weight: 600;
        margin-bottom: 0.25rem;
        display: block;
      }
      .uni-compact-form .form-control {
        padding: 0.45rem 0.7rem;
        font-size: 0.84rem;
        border-radius: 0.45rem;
      }
      .uni-compact-box {
        background: var(--bg-card, #ffffff);
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 12px;
        padding: 1.15rem;
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.06);
      }
      .uni-compact-section {
        border: 1px solid var(--border-subtle, #e2e8f0);
        border-radius: 10px;
        padding: 0.9rem 1rem;
        margin-bottom: 0.85rem;
        background: var(--bg-main, #ffffff);
      }
    </style>

    <section class="uni-req-section" id="request" style="padding: 2.5rem 0;">
      <div class="container" style="max-width: 680px;">
        <div class="uni-req-card" style="padding: 1.75rem;">
          <div class="text-center" style="margin-bottom: 0.5rem;">
            <span class="uni-hero-badge" style="font-size: 0.72rem;">${t("uni_req_badge")}</span>
            <h2 style="font-size: clamp(1.4rem, 2.5vw, 1.75rem); font-weight: 800; color: var(--text-main); margin: 0.5rem 0 0.35rem 0;">${t("uni_req_title")}</h2>
            <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 520px; margin: 0 auto 1.1rem; line-height: 1.5;">
              Register your university &amp; admin credentials for Super Admin approval.
            </p>
            <button type="button" id="open-uni-onboarding-btn" class="btn btn-primary" style="font-weight: 700; font-size: 0.88rem; padding: 0.65rem 1.5rem; border-radius: 0.6rem; display: inline-flex; align-items: center; gap: 0.4rem; box-shadow: 0 6px 16px rgba(2, 132, 199, 0.2);">
              <span>+ Request University Onboarding</span>
            </button>
          </div>

          <div id="uni-onboarding-panel" class="uni-onboarding-overlay" role="dialog" aria-modal="true" aria-labelledby="uni-modal-title">
            <div class="uni-onboarding-dialog">
              <form id="uni-request-form" class="uni-compact-box uni-compact-form">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem;">
                  <div>
                    <h3 id="uni-modal-title" style="margin: 0; font-size: 1.05rem; font-weight: 800; color: var(--text-main);">Request University Onboarding</h3>
                    <p style="margin: 0.1rem 0 0; font-size: 0.78rem; color: var(--text-muted);">Submit university &amp; admin login details for Super Admin approval.</p>
                  </div>
                  <button type="button" id="close-uni-onboarding-x" aria-label="Close modal" style="width: 30px; height: 30px; border-radius: 8px; border: 1px solid var(--border-subtle, #e2e8f0); background: var(--bg-subtle, #f8fafc); color: var(--text-main); cursor: pointer; font-size: 1.1rem; line-height: 1; display: flex; align-items: center; justify-content: center;">&times;</button>
                </div>
              <!-- University Details -->
              <div class="uni-compact-section">
                <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.7rem; padding-bottom: 0.45rem; border-bottom: 1px solid var(--border-subtle);">
                  <div style="width: 26px; height: 26px; border-radius: 6px; background: #0f172a; color: #fff; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3"/></svg>
                  </div>
                  <h3 style="margin: 0; font-size: 0.88rem; font-weight: 700; color: var(--text-main);">University Details</h3>
                </div>

                <div class="grid grid-2" style="gap: 0.75rem; margin-bottom: 0.7rem;">
                  <div>
                    <label class="form-label" for="req-uni-name">University Name <span style="color:#ef4444;">*</span></label>
                    <input type="text" id="req-uni-name" class="form-control" placeholder="Daffodil International University" required />
                  </div>
                  <div>
                    <label class="form-label" for="req-uni-slug">Short Code (Slug) <span style="color:#ef4444;">*</span></label>
                    <input type="text" id="req-uni-slug" class="form-control" placeholder="diu" required />
                  </div>
                </div>

                <div class="grid grid-2" style="gap: 0.75rem;">
                  <div>
                    <label class="form-label" for="req-uni-domain">Email Domain <span style="color:#ef4444;">*</span></label>
                    <div class="uni-domain-input-wrap">
                      <span class="uni-domain-prefix">@</span>
                      <input type="text" id="req-uni-domain" class="form-control" placeholder="diu.edu.bd" required />
                    </div>
                  </div>
                  <div>
                    <label class="form-label" for="req-uni-location">Campus Location</label>
                    <input type="text" id="req-uni-location" class="form-control" placeholder="Ashulia, Dhaka" />
                  </div>
                </div>
              </div>

              <!-- University Admin Login -->
              <div class="uni-compact-section">
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.7rem; padding-bottom: 0.45rem; border-bottom: 1px solid var(--border-subtle);">
                  <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="width: 26px; height: 26px; border-radius: 6px; background: #0f172a; color: #f59e0b; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
                    </div>
                    <h3 style="margin: 0; font-size: 0.88rem; font-weight: 700; color: var(--text-main);">University Admin Login</h3>
                  </div>
                  <span style="background: #0f172a; color: #fff; font-size: 0.65rem; font-weight: 700; padding: 0.2rem 0.5rem; border-radius: 999px;">Direct Access</span>
                </div>

                <div class="grid grid-2" style="gap: 0.75rem; margin-bottom: 0.7rem;">
                  <div>
                    <label class="form-label" for="req-admin-name">Admin Full Name <span style="color:#ef4444;">*</span></label>
                    <input type="text" id="req-admin-name" class="form-control" placeholder="Md Tarek Rahaman" required />
                  </div>
                  <div>
                    <label class="form-label" for="req-admin-email">Admin Email <span style="color:#ef4444;">*</span></label>
                    <input type="email" id="req-admin-email" class="form-control" placeholder="admin@diu.edu.bd" required />
                  </div>
                </div>

                <div class="grid grid-2" style="gap: 0.75rem;">
                  <div>
                    <label class="form-label" for="req-admin-username">Login Username <span style="color:#ef4444;">*</span></label>
                    <input type="text" id="req-admin-username" class="form-control" placeholder="diuadmin" required />
                  </div>
                  <div>
                    <label class="form-label" for="req-admin-password">Login Password <span style="color:#ef4444;">*</span></label>
                    <div class="uni-pw-wrap">
                      <input type="password" id="req-admin-password" class="form-control" placeholder="Min 6 characters" minlength="6" style="padding-right: 2.1rem;" required />
                      <button type="button" id="toggle-req-pw-btn" class="uni-pw-toggle" aria-label="Toggle password visibility">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div id="req-feedback" class="form-feedback" style="display: none; text-align: center; margin-bottom: 0.75rem; font-size: 0.82rem;"></div>

              <div style="display: flex; justify-content: flex-end; align-items: center; gap: 0.6rem;">
                <button type="button" id="cancel-uni-onboarding-btn" class="btn btn-outline btn-sm" style="padding: 0.5rem 1rem; border-radius: 0.5rem; font-weight: 600; font-size: 0.82rem;">
                  Cancel
                </button>
                <button type="submit" id="submit-uni-onboarding-btn" class="btn btn-primary btn-sm" style="background: #0f172a; border-color: #0f172a; color: #fff; font-weight: 700; padding: 0.5rem 1.2rem; border-radius: 0.5rem; font-size: 0.82rem;">
                  + Submit Request
                </button>
              </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export async function initUniversitiesEvents() {
  const grid = document.getElementById("universities-grid");
  const indicator = document.getElementById("uni-status-indicator");
  const form = document.getElementById("uni-request-form");
  const feedback = document.getElementById("req-feedback");

  // Attempt to fetch universities dynamically from the backend
  try {
    const res = await apiFetch("/api/v1/universities");
    if (res.ok && Array.isArray(res.data)) {
      const apiMap = new Map();
      res.data.forEach((u) => {
        if (u && u.slug) apiMap.set(u.slug.toLowerCase(), u);
      });

      // Filter and merge top 5 universities (NSU, DU, AIUB, BRAC, IUB)
      const topUniversities = TOP_UNIVERSITIES.map((top) => {
        const fromApi = apiMap.get(top.slug.toLowerCase());
        if (!fromApi) return top;
        return {
          ...top,
          name: fromApi.name || top.name,
          email_domain: fromApi.email_domain || top.email_domain,
          primary_color: fromApi.primary_color || top.primary_color,
          is_active: fromApi.is_active !== undefined ? fromApi.is_active : top.is_active,
        };
      });

      if (indicator) {
        indicator.innerHTML = `<span class="pulse-dot"></span><span>${t("uni_tenants_online", { count: topUniversities.length, plural: topUniversities.length > 1 ? "s" : "" })}</span>`;
        indicator.className = "badge badge-live";
      }

      if (grid && topUniversities.length > 0) {
        grid.innerHTML = topUniversities.map(renderUniversityCard).join("");
      }
    }
  } catch (err) {
    if (indicator) {
      indicator.innerHTML = `<span class="pulse-dot"></span><span>${t("uni_tenants_online", { count: TOP_UNIVERSITIES.length, plural: "s" })}</span>`;
      indicator.className = "badge badge-live";
    }
  }

  const openBtn = document.getElementById("open-uni-onboarding-btn");
  const cancelBtn = document.getElementById("cancel-uni-onboarding-btn");
  const closeXBtn = document.getElementById("close-uni-onboarding-x");
  const panel = document.getElementById("uni-onboarding-panel");
  const togglePwBtn = document.getElementById("toggle-req-pw-btn");
  const pwInput = document.getElementById("req-admin-password");
  const submitBtn = document.getElementById("submit-uni-onboarding-btn");

  const closeOnboardingModal = () => {
    if (!panel) return;
    panel.classList.remove("is-open");
    document.body.style.overflow = "";
    if (feedback) feedback.style.display = "none";
  };

  if (openBtn && panel) {
    openBtn.addEventListener("click", () => {
      panel.classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
  }

  if (cancelBtn) cancelBtn.addEventListener("click", closeOnboardingModal);
  if (closeXBtn) closeXBtn.addEventListener("click", closeOnboardingModal);
  if (panel) {
    panel.addEventListener("click", (e) => {
      if (e.target === panel) closeOnboardingModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel && panel.classList.contains("is-open")) {
      closeOnboardingModal();
    }
  });

  if (togglePwBtn && pwInput) {
    togglePwBtn.addEventListener("click", () => {
      pwInput.type = pwInput.type === "password" ? "text" : "password";
    });
  }

  // Handle University Onboarding Request Form
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (feedback) feedback.style.display = "none";

      const rawDomain = document.getElementById("req-uni-domain").value.trim().toLowerCase();
      const cleanedDomain = (rawDomain.includes("@") ? rawDomain.split("@").pop() : rawDomain).replace(/^@+/, "");

      const payload = {
        university_name: document.getElementById("req-uni-name").value.trim(),
        slug: document.getElementById("req-uni-slug").value.trim().toLowerCase(),
        email_domain: cleanedDomain,
        campus_location: document.getElementById("req-uni-location").value.trim() || null,
        admin_full_name: document.getElementById("req-admin-name").value.trim(),
        admin_email: document.getElementById("req-admin-email").value.trim().toLowerCase(),
        admin_username: document.getElementById("req-admin-username").value.trim().toLowerCase(),
        admin_password: document.getElementById("req-admin-password").value,
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting...";
      }

      try {
        const res = await apiFetch("/api/v1/universities/onboarding-request", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          if (feedback) {
            feedback.textContent = `Request submitted for ${payload.university_name}! Once Super Admin approves & activates it, you can log in with ${payload.admin_email} or username '${payload.admin_username}'.`;
            feedback.className = "form-feedback success";
            feedback.style.display = "block";
          }
          form.reset();
        } else {
          const errMsg = res.data?.detail || "Could not submit onboarding request.";
          if (feedback) {
            feedback.textContent = errMsg;
            feedback.className = "form-feedback error";
            feedback.style.display = "block";
          }
        }
      } catch (err) {
        if (feedback) {
          feedback.textContent = "Network error. Please try again.";
          feedback.className = "form-feedback error";
          feedback.style.display = "block";
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "+ Submit Onboarding Request";
        }
      }
    });
  }
}
