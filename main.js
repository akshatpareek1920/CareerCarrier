// Career Assessment Quiz - FIXED for Multi-Page System
let currentStep = 0;
let answers = [];
const totalQuestions = QUESTIONS.length;

const stepContainer = document.getElementById("step-container");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    answers = new Array(totalQuestions).fill(null);
    showStep(0);
    updateProgress();
    console.log(`✓ Assessment initialized: ${totalQuestions} questions`);
});

function showStep(step) {
    currentStep = step;
    const question = QUESTIONS[step];

    stepContainer.innerHTML = `
        <div class="question-card">
            <h2 class="question-number">Question ${step + 1} of ${totalQuestions}</h2>
            <h3 class="question-text">${question.q}</h3>
            <div class="options-grid">
                ${question.options.map((opt, idx) => `
                    <label class="option-card ${answers[step] === idx ? 'selected' : ''}">
                        <input 
                            type="radio" 
                            name="q${step}" 
                            value="${idx}"
                            ${answers[step] === idx ? 'checked' : ''}
                            onchange="selectAnswer(${idx})"
                        >
                        <span class="option-text">${opt}</span>
                        <span class="checkmark"><i class="fas fa-check"></i></span>
                    </label>
                `).join('')}
            </div>
        </div>
    `;

    // Update button states
    prevBtn.disabled = (step === 0);
    prevBtn.style.opacity = (step === 0) ? '0.5' : '1';

    if (step === totalQuestions - 1) {
        nextBtn.innerHTML = '<i class="fas fa-check"></i> Submit';
        nextBtn.classList.add('submit-btn');
    } else {
        nextBtn.innerHTML = 'Next <i class="fas fa-arrow-right"></i>';
        nextBtn.classList.remove('submit-btn');
    }

    updateProgress();

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectAnswer(optionIndex) {
    answers[currentStep] = optionIndex;

    // Visual feedback
    const options = document.querySelectorAll('.option-card');
    options.forEach((opt, idx) => {
        if (idx === optionIndex) {
            opt.classList.add('selected');
        } else {
            opt.classList.remove('selected');
        }
    });

    // Auto-advance after selection (with delay for visual feedback)
    if (currentStep < totalQuestions - 1) {
        setTimeout(() => {
            goNext();
        }, 300);
    }
}

function updateProgress() {
    const progress = ((currentStep + 1) / totalQuestions) * 100;
    progressBar.style.width = progress + '%';
    progressText.textContent = `Question ${currentStep + 1} of ${totalQuestions}`;
}

function goNext() {
    if (answers[currentStep] === null) {
        alert('Please select an answer before proceeding.');
        return;
    }

    if (currentStep === totalQuestions - 1) {
        submitAssessment();
    } else {
        showStep(currentStep + 1);
    }
}

function goPrev() {
    if (currentStep > 0) {
        showStep(currentStep - 1);
    }
}

async function submitAssessment() {
    // Check if all questions are answered
    if (answers.includes(null)) {
        alert('Please answer all questions before submitting.');
        return;
    }

    // Show loading state
    nextBtn.disabled = true;
    nextBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

    try {
        const response = await fetch('/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ answers: answers })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        // Redirect to results page with token
        window.location.href = `/share/${data.token}`;

    } catch (error) {
        console.error('Submission error:', error);
        alert('Error submitting assessment. Please try again.\n\nError: ' + error.message);
        nextBtn.disabled = false;
        nextBtn.innerHTML = '<i class="fas fa-check"></i> Submit';
    }
}

// Event listeners
nextBtn.addEventListener('click', goNext);
prevBtn.addEventListener('click', goPrev);

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' && currentStep < totalQuestions - 1 && answers[currentStep] !== null) {
        goNext();
    } else if (e.key === 'ArrowLeft' && currentStep > 0) {
        goPrev();
    } else if (e.key === 'Enter' && answers[currentStep] !== null) {
        goNext();
    }
});

console.log('✓ Assessment quiz script loaded');
