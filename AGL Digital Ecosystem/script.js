/* =====================================================
   AGL DIGITAL ECOSYSTEM — SITE SCRIPT
   Handles: live English & Bangla date, search box toggle,
   language switcher, dropdown menus (desktop + mobile tap),
   and the AEP registration CTA.
   ===================================================== */

document.addEventListener('DOMContentLoaded', function () {
  setDates();
  initDropdowns();
  initLangSwitch();
  initOutsideClickClose();
  initDocumentWidgets();
  initAEPForm();
});

/* ---------- 1. English & Bangla date in the top bar ---------- */
function setDates() {
  const now = new Date();

  // English date, e.g. "22 July 2026"
  const englishDateEl = document.getElementById('english-date');
  if (englishDateEl) {
    const enFormatter = new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    englishDateEl.textContent = enFormatter.format(now);
  }

  // Bangla date, e.g. "২২ জুলাই ২০২৬"
  const banglaDateEl = document.getElementById('bangla-date');
  if (banglaDateEl) {
    try {
      const bnFormatter = new Intl.DateTimeFormat('bn-BD-u-ca-gregory', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
      banglaDateEl.textContent = bnFormatter.format(now);
    } catch (e) {
      // Fallback if the browser doesn't support the bn-BD locale
      banglaDateEl.textContent = toBanglaDigits(
        `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`
      );
    }
  }
}

// Converts standard digits to Bangla numerals (used as a fallback)
function toBanglaDigits(str) {
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return str.replace(/[0-9]/g, (d) => bnDigits[d]);
}

/* ---------- 2. Search box toggle (top bar search icon) ---------- */
function toggleSearch() {
  const searchContainer = document.getElementById('search-container');
  if (!searchContainer) return;

  const isHidden =
    searchContainer.style.display === 'none' || searchContainer.style.display === '';

  searchContainer.style.display = isHidden ? 'flex' : 'none';

  if (isHidden) {
    const input = searchContainer.querySelector('.search-input');
    if (input) input.focus();
  }
}

// Run the search when the button is clicked or Enter is pressed
document.addEventListener('click', function (e) {
  if (e.target.closest('.search-wrap button')) {
    runSearch();
  }
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && e.target.classList.contains('search-input')) {
    runSearch();
  }
});

function runSearch() {
  const input = document.querySelector('.search-input');
  const query = input ? input.value.trim() : '';
  if (!query) {
    if (input) input.focus();
    return;
  }
  // Placeholder behaviour until a real search endpoint is wired up
  alert(`Searching AGL Ecosystem for: "${query}"`);
}

/* ---------- 3. Language switcher (বাংলা / English) ---------- */
function initLangSwitch() {
  const langSelect = document.querySelector('.lang-select');
  if (!langSelect) return;

  // Restore any previously chosen language for this browser
  const savedLang = localStorageGet('agl-lang');
  if (savedLang) {
    langSelect.value = savedLang;
    document.documentElement.lang = savedLang === 'বাংলা' ? 'bn' : 'en';
  }

  langSelect.addEventListener('change', function () {
    const selected = langSelect.value;
    document.documentElement.lang = selected === 'বাংলা' ? 'bn' : 'en';
    localStorageSet('agl-lang', selected);
    // Hook point: full translation swap can be wired in here
    // once per-element bn/en text sources are added to the markup.
  });
}

// Wrapped so the script never throws in environments where storage is blocked
function localStorageGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}
function localStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (e) {
    /* no-op */
  }
}

/* ---------- 4. Dropdown menus (Company / AEP / ASA / Shop / Privacy) ---------- */
function initDropdowns() {
  const dropdowns = document.querySelectorAll('.nav-links > li.dropdown');

  dropdowns.forEach((item) => {
    const link = item.querySelector('a');
    if (!link) return;

    link.addEventListener('click', function (e) {
      // Only intercept the click as a toggle on touch/mobile widths;
      // desktop already opens the menu on hover via CSS.
      if (window.innerWidth <= 900) {
        e.preventDefault();
        const isOpen = item.classList.contains('open');

        // Close any other open dropdown first
        dropdowns.forEach((d) => d.classList.remove('open'));

        if (!isOpen) {
          item.classList.add('open');
        }
      }
    });
  });
}

/* ---------- 5. Close dropdowns / search when clicking elsewhere ---------- */
function initOutsideClickClose() {
  document.addEventListener('click', function (e) {
    // Close mobile dropdowns
    if (!e.target.closest('.nav-links > li.dropdown')) {
      document.querySelectorAll('.nav-links > li.dropdown.open').forEach((d) => {
        d.classList.remove('open');
      });
    }

    // Close the search box if the click was outside it and its toggle icon
    const searchContainer = document.getElementById('search-container');
    const searchIcon = document.querySelector('.fa-search');
    if (
      searchContainer &&
      searchContainer.style.display === 'flex' &&
      !e.target.closest('#search-container') &&
      e.target !== searchIcon
    ) {
      searchContainer.style.display = 'none';
    }
  });
}

/* =====================================================
   6. COMPANY DOCUMENT VERIFY WIDGETS
   (About AGL, Vision/Mission/Philosophy, Documentation &
   Transparency, Constitution of AGL)

   HOW IT WORKS ON A REAL SERVER:
   - Put the actual PDF files in a "documents" folder next
     to index.html, named exactly:
       documents/about-agl.pdf
       documents/vision-mission-philosophy.pdf
       documents/documentation-transparency.pdf
       documents/constitution-of-agl.pdf
   - The "Download PDF" buttons already point to those paths,
     so visitors can download/verify them with no extra setup.

   THE "Upload / Replace (Admin)" BUTTON:
   - Lets an admin pick a new PDF straight from this browser
     to preview instantly, without touching server files.
   - The chosen file is stored ONLY in this browser
     (via localStorage), so it is a local preview/override,
     not a site-wide upload. To make a new PDF visible to
     every visitor, replace the file in the "documents"
     folder on the server.
   ===================================================== */
function initDocumentWidgets() {
  const docKeys = ['about', 'vision', 'documentation', 'constitution'];
  const storagePrefix = 'agl-doc-';

  docKeys.forEach((key) => {
    const statusEl = document.getElementById('status-' + key);
    const downloadEl = document.getElementById('download-' + key);
    if (!statusEl || !downloadEl) return;

    const saved = localStorageGet(storagePrefix + key);
    if (saved) {
      applyStoredDocument(key, saved, statusEl, downloadEl);
    } else {
      statusEl.textContent = '✅ Official PDF available below — click Download to verify.';
    }
  });

  // Wire up every upload input
  document.querySelectorAll('.doc-upload-input').forEach((input) => {
    input.addEventListener('change', function (e) {
      const key = input.getAttribute('data-doc');
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      if (file.type !== 'application/pdf') {
        alert('Please choose a PDF file only.');
        input.value = '';
        return;
      }

      const statusEl = document.getElementById('status-' + key);
      const downloadEl = document.getElementById('download-' + key);
      if (statusEl) statusEl.textContent = 'Uploading “' + file.name + '”…';

      const reader = new FileReader();
      reader.onload = function () {
        const base64Data = reader.result; // data:application/pdf;base64,...
        localStorageSet(storagePrefix + key, JSON.stringify({
          name: file.name,
          data: base64Data
        }));
        applyStoredDocument(key, localStorageGet(storagePrefix + key), statusEl, downloadEl);
      };
      reader.onerror = function () {
        if (statusEl) statusEl.textContent = '⚠️ Could not read that file. Please try again.';
      };
      reader.readAsDataURL(file);
    });
  });
}

function applyStoredDocument(key, savedJson, statusEl, downloadEl) {
  try {
    const parsed = JSON.parse(savedJson);
    if (downloadEl) {
      downloadEl.href = parsed.data;
      downloadEl.setAttribute('download', parsed.name || (key + '.pdf'));
    }
    if (statusEl) {
      statusEl.textContent = '✅ Custom PDF “' + parsed.name + '” uploaded in this browser (preview only — replace the file on the server to publish it to all visitors).';
    }
  } catch (e) {
    if (statusEl) statusEl.textContent = '✅ Official PDF available below — click Download to verify.';
  }
}

/* =====================================================
   7. AEP REGISTRATION FORM
   (Select program -> shows the official Google Form link
   -> optional on-site biodata + document + payment form)

   IMPORTANT LIMITATION:
   This page is plain HTML/CSS/JS with no server behind it.
   The "Submit Registration" button below cannot, by itself,
   send an SMS to +8801901-372300 or save data anywhere —
   there is no backend to do that. What it DOES do:
     1) Validates the fields client-side.
     2) Shows an on-screen confirmation summary.
   To make submissions really reach AGL (as a database entry
   and/or an SMS/WhatsApp alert to that number), this form
   needs to be connected to a backend — e.g. a Google Apps
   Script Web App writing to a Google Sheet (which can then
   trigger SMS via a gateway like Sk Tech/Alpha SMS/Twilio),
   or a small custom server. Ask if you'd like that wired up.
   Until then, always keep the "Open Official Google Form"
   button as the real, working registration path.
   ===================================================== */
function initAEPForm() {
  const select = document.getElementById('aep-program-select');
  const linkBox = document.getElementById('aep-google-link-box');
  const linkText = document.getElementById('aep-google-link-text');
  const linkBtn = document.getElementById('aep-google-link');
  const biodataForm = document.getElementById('aep-biodata-form');
  const confirmationBox = document.getElementById('aep-confirmation');

  if (!select) return;

  function showProgram(code) {
    const option = select.querySelector('option[value="' + code + '"]');
    if (!option) return;

    select.value = code;
    const link = option.getAttribute('data-link');
    const label = option.getAttribute('data-label') || option.textContent;

    if (link && linkBox && linkBtn && linkText) {
      linkText.textContent = '🔗 Official Registration Form — ' + label;
      linkBtn.href = link;
      linkBox.style.display = 'block';
    }
    if (biodataForm) biodataForm.style.display = 'flex';
    if (confirmationBox) confirmationBox.style.display = 'none';
  }

  select.addEventListener('change', function () {
    if (select.value) {
      showProgram(select.value);
    } else {
      if (linkBox) linkBox.style.display = 'none';
      if (biodataForm) biodataForm.style.display = 'none';
    }
  });

  // Auto-select + scroll when a dropdown/footer link like #aep-sep is clicked
  function handleHash() {
    const hash = window.location.hash.replace('#', '');
    const match = hash.match(/^aep-(sep|wep|hep|pep|rep|eep|bep)$/i);
    if (match) {
      const code = match[1].toUpperCase();
      showProgram(code);
      const target = document.getElementById('aep-register');
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth' }), 50);
      }
    }
  }
  window.addEventListener('hashchange', handleHash);
  handleHash(); // run once in case the page loaded directly on a #aep-xxx link

  // Handle the on-site biodata + payment form submission
  if (biodataForm) {
    biodataForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const programCode = select.value;
      const programOption = select.querySelector('option[value="' + programCode + '"]');
      const programLabel = programOption ? (programOption.getAttribute('data-label') || programOption.textContent) : '';

      const name = document.getElementById('aep-name').value.trim();
      const father = document.getElementById('aep-father').value.trim();
      const mother = document.getElementById('aep-mother').value.trim();
      const docType = document.getElementById('aep-doc-type').value;
      const docNumber = document.getElementById('aep-doc-number').value.trim();
      const txnId = document.getElementById('aep-txn-id').value.trim();
      const docImageInput = document.getElementById('aep-doc-image');
      const hasImage = docImageInput && docImageInput.files && docImageInput.files.length > 0;

      if (!programCode || !name || !father || !mother || !docType || !docNumber || !txnId) {
        alert('Please fill in all required fields (program, name, parents\u2019 names, document type & number, and transaction ID) before submitting.');
        return;
      }

      if (confirmationBox) {
        confirmationBox.style.display = 'block';
        confirmationBox.innerHTML =
          '<strong>✅ Registration details received on this page</strong><br><br>' +
          'Program: ' + programLabel + '<br>' +
          'Name: ' + name + '<br>' +
          'Father\u2019s Name: ' + father + '<br>' +
          'Mother\u2019s Name: ' + mother + '<br>' +
          'Document: ' + docType + ' — ' + docNumber + '<br>' +
          'Document Photo: ' + (hasImage ? 'Attached ✅' : 'Not attached') + '<br>' +
          'Transaction ID: ' + txnId + '<br><br>' +
          '⚠️ This site currently has no live backend, so this confirmation is shown only in your own browser — ' +
          'it is not yet saved to AGL\u2019s system or sent as an SMS. To make sure AGL actually receives your ' +
          'registration and payment proof, please also open the official Google Form above and submit it there.';
        confirmationBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }
}/* ==========================
   MOBILE MENU TOGGLE
========================== */

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {
        navLinks.classList.toggle("active");
    });

    // Close menu after clicking a menu item (Mobile)
    document.querySelectorAll(".nav-links a").forEach(link => {
        link.addEventListener("click", function () {
            if (window.innerWidth <= 992) {
                navLinks.classList.remove("active");
            }
        });
    });

}