// ════════════════════════════════════════════════════════════════
// NEW FEATURES JavaScript - All 5 Features
// ════════════════════════════════════════════════════════════════

// 1. SALARY CALCULATOR
function openSalaryCalculator(career, salaryRange) {
    const modal = document.getElementById('salary-calculator-modal');
    document.getElementById('calc-career-name').textContent = career;

    // Extract min and max salary
    const range = salaryRange.match(/₹([0-9]+)-([0-9]+)/);
    if (range) {
        const minSalary = parseInt(range[1]);
        const maxSalary = parseInt(range[2]);

        // Calculate different formats
        const formatSalary = (lpa) => {
            const annual = lpa * 100000;
            const taxRate = 0.30; // 30% tax
            const monthly = Math.round(annual / 12 * (1 - taxRate));
            const weekly = Math.round(monthly / 4.33);
            const daily = Math.round(weekly / 5);
            const hourly = Math.round(daily / 8);

            return {
                annual: annual.toLocaleString(),
                monthly: monthly.toLocaleString(),
                weekly: weekly.toLocaleString(),
                daily: daily.toLocaleString(),
                hourly: hourly.toLocaleString()
            };
        };

        const minFormat = formatSalary(minSalary);
        const maxFormat = formatSalary(maxSalary);

        let html = `
            <div class="salary-comparison">
                <div class="salary-range">
                    <h4>Annual Salary: ₹${minSalary}-${maxSalary} LPA</h4>
                </div>

                <div class="salary-format">
                    <div class="format-card">
                        <div class="format-label">Monthly (After 30% Tax)</div>
                        <div class="format-value">₹${minFormat.monthly} - ₹${maxFormat.monthly}</div>
                    </div>

                    <div class="format-card">
                        <div class="format-label">Weekly</div>
                        <div class="format-value">₹${minFormat.weekly} - ₹${maxFormat.weekly}</div>
                    </div>

                    <div class="format-card">
                        <div class="format-label">Daily (5-day week)</div>
                        <div class="format-value">₹${minFormat.daily} - ₹${maxFormat.daily}</div>
                    </div>

                    <div class="format-card">
                        <div class="format-label">Hourly (8-hour day)</div>
                        <div class="format-value">₹${minFormat.hourly} - ₹${maxFormat.hourly}</div>
                    </div>
                </div>

                <div class="salary-note">
                    <p><strong>Note:</strong> Calculations assume 30% tax deduction (approximate for India)</p>
                </div>
            </div>
        `;

        document.getElementById('salary-calculator-content').innerHTML = html;
        modal.classList.add('active');
    }
}

// 2. CAREER PATH TIMELINE
function openCareerTimeline(career) {
    const modal = document.getElementById('timeline-modal');
    document.getElementById('timeline-career-name').textContent = career;

    const timeline = `
        <div class="career-timeline">
            <div class="timeline-item">
                <div class="timeline-marker timeline-0">
                    <span>NOW</span>
                </div>
                <div class="timeline-content">
                    <h4>Year 0: Getting Started</h4>
                    <ul>
                        <li>✅ Research your chosen career</li>
                        <li>✅ Identify core skills needed</li>
                        <li>✅ Enroll in first course</li>
                        <li>✅ Build your learning plan</li>
                    </ul>
                </div>
            </div>

            <div class="timeline-item">
                <div class="timeline-marker timeline-1">
                    <span>Year 1</span>
                </div>
                <div class="timeline-content">
                    <h4>Foundation & Learning</h4>
                    <ul>
                        <li>🎓 Complete 1-2 foundational courses</li>
                        <li>📂 Build first portfolio projects</li>
                        <li>🏅 Get first certification</li>
                        <li>🤝 Start networking in the field</li>
                        <li>💰 Expected salary: Entry-level</li>
                    </ul>
                </div>
            </div>

            <div class="timeline-item">
                <div class="timeline-marker timeline-2">
                    <span>Year 2-3</span>
                </div>
                <div class="timeline-content">
                    <h4>Growth & Experience</h4>
                    <ul>
                        <li>💼 Gain 1-2 years professional experience</li>
                        <li>🔧 Build advanced projects/portfolio</li>
                        <li>📚 Complete advanced certifications</li>
                        <li>📈 Growing industry recognition</li>
                        <li>💰 Expected salary: Mid-level (₹8-15 LPA)</li>
                    </ul>
                </div>
            </div>

            <div class="timeline-item">
                <div class="timeline-marker timeline-3">
                    <span>Year 4-5</span>
                </div>
                <div class="timeline-content">
                    <h4>Excellence & Leadership</h4>
                    <ul>
                        <li>🌟 Senior-level expertise developed</li>
                        <li>👥 Lead projects or mentor juniors</li>
                        <li>🎖️ Multiple advanced certifications</li>
                        <li>🏆 Industry recognition & awards</li>
                        <li>💰 Expected salary: Senior (₹15-30 LPA)</li>
                    </ul>
                </div>
            </div>

            <div class="timeline-item">
                <div class="timeline-marker timeline-4">
                    <span>Year 5+</span>
                </div>
                <div class="timeline-content">
                    <h4>Mastery & Leadership</h4>
                    <ul>
                        <li>🎯 Expert-level mastery achieved</li>
                        <li>💼 Executive or management positions</li>
                        <li>🌍 Potential for global opportunities</li>
                        <li>📖 Thought leadership & speaking</li>
                        <li>💰 Expected salary: Expert (₹30-50+ LPA)</li>
                    </ul>
                </div>
            </div>
        </div>
    `;

    document.getElementById('timeline-content').innerHTML = timeline;
    modal.classList.add('active');
}

// 3. SKILLS ASSESSMENT
function openSkillsAssessment(career, skills) {
    const modal = document.getElementById('skills-modal');
    document.getElementById('skills-career-name').textContent = career;

    // Categorize skills
    const criticalSkills = skills.slice(0, 2); // First 2 are critical
    const importantSkills = skills.slice(2, 4); // Next 2 are important
    const niceToHave = skills.slice(4); // Rest are nice-to-have

    let html = `
        <div class="skills-breakdown">
            <div class="skills-category critical">
                <h4>🔴 Critical Skills (Learn First!)</h4>
                <p>These are essential for entry-level positions</p>
                <div class="skills-list">
        `;

    criticalSkills.forEach(skill => {
        html += `
            <div class="skill-item">
                <span class="skill-name">${skill}</span>
                <span class="skill-time">3-6 months</span>
                <div class="skill-progress">
                    <div class="progress-bar"></div>
                </div>
            </div>
        `;
    });

    html += `
                </div>
            </div>

            <div class="skills-category important">
                <h4>🟡 Important Skills (Learn Next)</h4>
                <p>These differentiate you from others</p>
                <div class="skills-list">
        `;

    (importantSkills.length > 0 ? importantSkills : ['Advanced Specialization']).forEach(skill => {
        html += `
            <div class="skill-item">
                <span class="skill-name">${skill}</span>
                <span class="skill-time">3-6 months</span>
                <div class="skill-progress">
                    <div class="progress-bar"></div>
                </div>
            </div>
        `;
    });

    html += `
                </div>
            </div>

            <div class="skills-category nice-to-have">
                <h4>🟢 Nice-to-Have Skills</h4>
                <p>Learn after gaining core competency</p>
                <div class="skills-list">
                    <div class="skill-item">
                        <span class="skill-name">Industry Specialization</span>
                        <span class="skill-time">Ongoing</span>
                    </div>
                    <div class="skill-item">
                        <span class="skill-name">Advanced Tools</span>
                        <span class="skill-time">6-12 months</span>
                    </div>
                </div>
            </div>

            <div class="learning-timeline">
                <h4>📋 Recommended Learning Timeline</h4>
                <ul>
                    <li><strong>Months 1-3:</strong> Critical skills foundation</li>
                    <li><strong>Months 4-6:</strong> Build projects using critical skills</li>
                    <li><strong>Months 7-9:</strong> Start learning important skills</li>
                    <li><strong>Months 10-12:</strong> Combine all skills in portfolio</li>
                    <li><strong>Year 2+:</strong> Explore nice-to-have skills & specialize</li>
                </ul>
            </div>
        </div>
    `;

    document.getElementById('skills-content').innerHTML = html;
    modal.classList.add('active');
}

// 4. SUCCESS STORIES
function openSuccessStories(career) {
    const modal = document.getElementById('stories-modal');
    document.getElementById('stories-career-name').textContent = career;

    // Sample success stories (would be dynamic in production)
    const stories = {
        'Software Engineer': [
            {
                name: 'Rajesh Kumar',
                company: 'Google',
                title: 'Senior Software Engineer',
                image: '👨‍💻',
                story: 'Started as a self-taught developer in 2018. Learned Python and JavaScript through online courses. Built a personal project that caught Google attention. Now leading a team of 8 engineers.',
                salary: '₹30 LPA',
                timeline: '6 years'
            }
        ],
        'Data Scientist': [
            {
                name: 'Priya Sharma',
                company: 'Amazon',
                title: 'Senior Data Scientist',
                image: '👩‍💼',
                story: 'Transitioned from software engineering to data science. Completed Andrew Ng Machine Learning course. Built predictive models at startups. Now at Amazon designing ML systems.',
                salary: '₹28 LPA',
                timeline: '4 years'
            }
        ]
    };

    const careerStories = stories[career] || [{
        name: 'Career Professional',
        company: 'Top Company',
        title: 'Senior Role',
        image: '⭐',
        story: 'This professional followed their passion, learned continuously, and achieved success in the field. Their journey shows dedication and persistence.',
        salary: '₹20+ LPA',
        timeline: '5+ years'
    }];

    let html = '<div class="stories-container">';

    careerStories.forEach(story => {
        html += `
            <div class="story-card">
                <div class="story-header">
                    <div class="story-avatar">${story.image}</div>
                    <div class="story-info">
                        <h4>${story.name}</h4>
                        <p class="job-title">${story.title} @ ${story.company}</p>
                    </div>
                </div>
                <div class="story-body">
                    <p>${story.story}</p>
                    <div class="story-stats">
                        <div class="stat">
                            <span class="label">Current Salary:</span>
                            <span class="value">${story.salary}</span>
                        </div>
                        <div class="stat">
                            <span class="label">Time to Success:</span>
                            <span class="value">${story.timeline}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    html += '</div>';

    document.getElementById('stories-content').innerHTML = html;
    modal.classList.add('active');
}

// 5. EXPORT COMPARISON
async function exportComparison() {
    const careers = document.querySelectorAll('.result-card.compare-selected');
    if (careers.length < 2) {
        alert('Please select at least 2 careers to compare!');
        return;
    }

    // Get comparison data
    const comparisonData = Array.from(careers).map(card => {
        const index = parseInt(card.dataset.index);
        return careers_global[index]; // Assuming global careers array
    });

    // Create PDF (would call backend to generate)
    console.log('Exporting comparison for:', comparisonData.map(c => c.career).join(', '));
    alert('📥 Comparison PDF downloading...');
    // In production, call: POST /export-comparison with comparison data
}

// Modal close functions
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Close modal on outside click
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// Close modal on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});
