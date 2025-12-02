// Elements
const pfOpenModal = document.getElementById('pf-open-modal');
const pfModalOverlay = document.getElementById('pf-modal-overlay');
const pfModalClose = document.getElementById('pf-modal-close');
const pfModalCancel = document.getElementById('pf-modal-cancel');
const pfForm = document.getElementById('pf-form');

const pfName = document.getElementById('pf-name');
const pfEmail = document.getElementById('pf-email');
const pfPhone = document.getElementById('pf-phone');
const pfLocation = document.getElementById('pf-location');
const pfEducation = document.getElementById('pf-education');
const pfInstitution = document.getElementById('pf-institution');
const pfStream = document.getElementById('pf-stream');
const pfGoal = document.getElementById('pf-goal');
const pfStrengths = document.getElementById('pf-strengths');
const pfAchievements = document.getElementById('pf-achievements');
const pfProjects = document.getElementById('pf-projects');
const pfLanguages = document.getElementById('pf-languages');
const pfLinks = document.getElementById('pf-links');

const pfGenerateBtn = document.getElementById('pf-generate-btn');
const pfEditBtn = document.getElementById('pf-edit-btn');
const pfDownloadBtn = document.getElementById('pf-download-btn');

const portfolioProgress = document.getElementById('portfolio-progress');
const portfolioPreviewSection = document.getElementById('pf-preview-section');
const pfPreview = document.getElementById('pf-preview');
const pfUpdated = document.getElementById('pf-updated');
const pfSavedName = document.getElementById('pf-saved-name');

let lastSuggestionsText = '';

// Modal open/close
if (pfOpenModal) {
  pfOpenModal.addEventListener('click', () => {
    pfModalOverlay.style.display = 'flex';
    loadDraft();
  });
}

[pfModalClose, pfModalCancel].forEach(btn => {
  if (btn) {
    btn.addEventListener('click', () => {
      pfModalOverlay.style.display = 'none';
    });
  }
});

// Close on overlay click
if (pfModalOverlay) {
  pfModalOverlay.addEventListener('click', (e) => {
    if (e.target === pfModalOverlay) {
      pfModalOverlay.style.display = 'none';
    }
  });
}

// Draft management
function saveDraft() {
  const draft = {
    name: pfName?.value || '',
    email: pfEmail?.value || '',
    phone: pfPhone?.value || '',
    location: pfLocation?.value || '',
    education: pfEducation?.value || '',
    institution: pfInstitution?.value || '',
    stream: pfStream?.value || '',
    goal: pfGoal?.value || '',
    strengths: pfStrengths?.value || '',
    achievements: pfAchievements?.value || '',
    projects: pfProjects?.value || '',
    languages: pfLanguages?.value || '',
    links: pfLinks?.value || ''
  };
  try {
    localStorage.setItem('portfolioDraft', JSON.stringify(draft));
  } catch (e) {
    console.warn('Could not save draft', e);
  }
}

function loadDraft() {
  try {
    const raw = localStorage.getItem('portfolioDraft');
    if (!raw) return;
    const d = JSON.parse(raw);
    if (pfName && d.name) pfName.value = d.name;
    if (pfEmail && d.email) pfEmail.value = d.email;
    if (pfPhone && d.phone) pfPhone.value = d.phone;
    if (pfLocation && d.location) pfLocation.value = d.location;
    if (pfEducation && d.education) pfEducation.value = d.education;
    if (pfInstitution && d.institution) pfInstitution.value = d.institution;
    if (pfStream && d.stream) pfStream.value = d.stream;
    if (pfGoal && d.goal) pfGoal.value = d.goal;
    if (pfStrengths && d.strengths) pfStrengths.value = d.strengths;
    if (pfAchievements && d.achievements) pfAchievements.value = d.achievements;
    if (pfProjects && d.projects) pfProjects.value = d.projects;
    if (pfLanguages && d.languages) pfLanguages.value = d.languages;
    if (pfLinks && d.links) pfLinks.value = d.links;
  } catch (e) {
    console.warn('Could not load draft', e);
  }
}

// Auto-save on input
[pfName, pfEmail, pfPhone, pfLocation, pfEducation, pfInstitution, pfStream, pfGoal, pfStrengths, pfAchievements, pfProjects, pfLanguages, pfLinks].forEach(el => {
  if (el) el.addEventListener('input', saveDraft);
});

// Form submit: Save data
if (pfForm) {
  pfForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveDraft();
    pfModalOverlay.style.display = 'none';
    portfolioProgress.style.display = 'block';
    if (pfSavedName) {
      pfSavedName.textContent = `Profile for ${pfName?.value || 'you'} is ready`;
    }
  });
}

// Edit button: Reopen modal
if (pfEditBtn) {
  pfEditBtn.addEventListener('click', () => {
    pfModalOverlay.style.display = 'flex';
  });
}

// Generate Profile Summary
if (pfGenerateBtn) {
  pfGenerateBtn.addEventListener('click', async () => {
    const payload = {
      name: pfName?.value || '',
      email: pfEmail?.value || '',
      phone: pfPhone?.value || '',
      location: pfLocation?.value || '',
      education: pfEducation?.value || '',
      institution: pfInstitution?.value || '',
      stream: pfStream?.value || '',
      career_goal: pfGoal?.value || '',
      strengths: pfStrengths?.value || '',
      achievements: pfAchievements?.value || '',
      projects: pfProjects?.value || '',
      languages: pfLanguages?.value || '',
      links: pfLinks?.value || ''
    };

    pfGenerateBtn.disabled = true;
    pfGenerateBtn.textContent = 'Creating summary...';
    pfPreview.innerHTML = '<p>Preparing your profile summary...</p>';

    try {
      const res = await fetch('/api/portfolio_suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        const msg = data.error || 'Could not prepare your profile. Please try again.';
        pfPreview.innerHTML = `<p style="color:red;">${msg}</p>`;
        return;
      }

      lastSuggestionsText = data.suggestions || '';
      renderPreview(lastSuggestionsText);
      pfDownloadBtn.disabled = false;
      portfolioPreviewSection.style.display = 'block';

      const now = new Date();
      if (pfUpdated) {
        pfUpdated.textContent = `Last updated: ${now.toLocaleString()}`;
      }
    } catch (err) {
      console.error('Portfolio error:', err);
      pfPreview.innerHTML = '<p style="color:red;">There was an issue. Please try again.</p>';
    } finally {
      pfGenerateBtn.disabled = false;
      pfGenerateBtn.textContent = 'Create My Profile Summary';
    }
  });
}

// Render preview
function renderPreview(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const aboutLines = [];
  const bulletLines = [];

  lines.forEach(line => {
    if (line.startsWith('-') || line.startsWith('•') || /^\d+\./.test(line)) {
      bulletLines.push(line.replace(/^[-•\d). ]+/, '').trim());
    } else {
      aboutLines.push(line);
    }
  });

  let html = '';
  if (aboutLines.length) {
    html += `<h4>About Me</h4><p>${aboutLines.join(' ')}</p>`;
  }
  if (bulletLines.length) {
    html += `<h4>Key Highlights</h4><ul>${bulletLines.map(b => `<li>${b}</li>`).join('')}</ul>`;
  }
  if (!html) {
    html = `<p style="color: var(--muted);">Your profile summary will appear here.</p>`;
  }
  pfPreview.innerHTML = html;
}

// Download PDF
if (pfDownloadBtn) {
  pfDownloadBtn.addEventListener('click', async () => {
    if (!lastSuggestionsText) return;

    const payload = {
      name: pfName?.value || '',
      email: pfEmail?.value || '',
      phone: pfPhone?.value || '',
      location: pfLocation?.value || '',
      education: pfEducation?.value || '',
      institution: pfInstitution?.value || '',
      stream: pfStream?.value || '',
      career_goal: pfGoal?.value || '',
      strengths: pfStrengths?.value || '',
      achievements: pfAchievements?.value || '',
      projects: pfProjects?.value || '',
      languages: pfLanguages?.value || '',
      links: pfLinks?.value || '',
      suggestions: lastSuggestionsText
    };

    pfDownloadBtn.disabled = true;
    pfDownloadBtn.textContent = 'Creating PDF...';

    try {
      const res = await fetch('/portfolio/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        alert('Error creating PDF. Please try again.');
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(payload.name || 'Portfolio').replace(/\s+/g, '_')}_Portfolio.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.error('PDF error', e);
      alert('Error downloading PDF. Please try again.');
    } finally {
      pfDownloadBtn.disabled = false;
      pfDownloadBtn.textContent = 'Download Portfolio as PDF';
    }
  });
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  loadDraft();
});
