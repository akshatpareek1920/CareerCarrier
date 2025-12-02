// College Search functionality - FIXED to load all colleges

const searchBtn = document.getElementById('search-btn');
const resultsSection = document.getElementById('results-section');
const loadingState = document.getElementById('loading-state');
const collegesGrid = document.getElementById('colleges-grid');
const resultsCount = document.getElementById('results-count');

if (searchBtn) {
    searchBtn.addEventListener('click', searchColleges);
}

async function searchColleges() {
    const career = document.getElementById('career-filter')?.value || '';
    const location = document.getElementById('location-filter')?.value || '';
    const budget = document.getElementById('budget-filter')?.value || '';
    const type = document.getElementById('type-filter')?.value || '';

    // Show loading
    if (resultsSection) resultsSection.style.display = 'none';
    if (loadingState) loadingState.style.display = 'block';

    try {
        const response = await fetch('/api/colleges', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ career, location, budget, type })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const colleges = await response.json();

        // Hide loading
        if (loadingState) loadingState.style.display = 'none';

        // Display results
        displayResults(colleges);

    } catch (error) {
        console.error('Error fetching colleges:', error);
        if (loadingState) loadingState.style.display = 'none';
        alert('Error searching colleges. Please try again.\n\nError: ' + error.message);
    }
}

function displayResults(colleges) {
    if (!resultsSection || !collegesGrid || !resultsCount) return;

    resultsSection.style.display = 'block';
    resultsCount.textContent = `Found ${colleges.length} colleges`;

    collegesGrid.innerHTML = '';

    if (colleges.length === 0) {
        collegesGrid.innerHTML =
            '<p style="text-align: center; color: var(--muted); padding: 40px; grid-column: 1/-1;">' +
            'No colleges found matching your criteria. Try adjusting your filters.' +
            '</p>';
        return;
    }

    colleges.forEach(college => {
        const card = createCollegeCard(college);
        collegesGrid.appendChild(card);
    });
}

function createCollegeCard(college) {
    const card = document.createElement('div');
    card.className = 'college-card';

    const courseTags = (college.courses || []).slice(0, 4).map(course =>
        `<span class="course-tag">${course}</span>`
    ).join('');

    card.innerHTML = `
        <div class="college-header">
            <div>
                <h3>${college.name || 'College Name'}</h3>
                <div class="college-location">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${college.location || 'Location'}</span>
                </div>
            </div>
            <div class="college-rating">
                <i class="fas fa-star"></i>
                ${college.rating || 'N/A'}
            </div>
        </div>

        <div class="college-info">
            <div class="info-row">
                <i class="fas fa-rupee-sign"></i>
                <span>${college.fees || 'Fees not available'}</span>
            </div>
            <div class="info-row">
                <i class="fas fa-chart-line"></i>
                <span>Placements: ${college.placements || 'N/A'}</span>
            </div>
            <div class="info-row">
                <i class="fas fa-building"></i>
                <span>${college.type || 'Institution'}</span>
            </div>
        </div>

        <div class="college-courses">
            <strong>Popular Courses:</strong>
            <div class="course-tags">
                ${courseTags || '<span class="course-tag">Various Courses</span>'}
            </div>
        </div>

        <div class="college-actions">
            <a href="${college.website || '#'}" target="_blank" class="btn btn-primary btn-sm">
                <i class="fas fa-external-link-alt"></i> Visit Website
            </a>
            <button class="btn btn-ghost btn-sm btn-more-info">
                <i class="fas fa-info-circle"></i> More Info
            </button>
        </div>
    `;

    // Wire up "More Info" → open chatbot with prefilled prompt
    const moreInfoBtn = card.querySelector('.btn-more-info');
    if (moreInfoBtn) {
        moreInfoBtn.addEventListener('click', () => {
            openCollegeInChatbot(college);
        });
    }

    return card;
}

/**
 * Redirects to /chatbot with a smart prefilled prompt for this college.
 */
function openCollegeInChatbot(college) {
    const careerValue = document.getElementById('career-filter')?.value || '';
    const careerText = careerValue ? careerValue.toLowerCase() : '';

    let prompt = `I want detailed guidance about the college "${college.name}" in ${college.location}.\n\n`;

    if (careerText) {
        prompt += `I am mainly interested in ${careerText} related programs.\n`;
    }

    const courses = (college.courses || []).join(', ');
    if (courses) {
        prompt += `The college offers courses like: ${courses}.\n`;
    }

    prompt +=
        "Please explain whether this college is a good fit for me, " +
        "what entrance exams / cut‑offs I should expect, hostel or campus life highlights, " +
        "and suggest 2‑3 alternative colleges in the same city that are strong for this field.";

    const url = `/chatbot?prefill=${encodeURIComponent(prompt)}`;
    window.location.href = url;
}

// Auto-search on page load with no filters (show all colleges)
// document.addEventListener('DOMContentLoaded', () => {
//     console.log('✓ College search script loaded');
//     searchColleges();
// });
