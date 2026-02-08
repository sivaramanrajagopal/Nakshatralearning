// Nakshatra Learning App - Main Application Logic

// State Management
let currentLanguage = localStorage.getItem('language') || 'english';
let isDarkMode = localStorage.getItem('darkMode') === 'true';
let currentFilter = 'all';
let learned = new Set(JSON.parse(localStorage.getItem('learned') || '[]'));
let bookmarked = new Set(JSON.parse(localStorage.getItem('bookmarked') || '[]'));
let currentView = 'main';
let quizState = { currentQuestion: 0, score: 0, answered: false, correctAnswer: '' };
let flashcardState = { currentIndex: 0, flipped: false };

// Initialize Application
function init() {
    try {
        // Check if nakshatras data is loaded
        if (typeof nakshatras === 'undefined') {
            console.error('Nakshatras data not loaded. Make sure data.js is loaded before app.js');
            document.getElementById('nakshatraGrid').innerHTML = 
                '<div class="no-results">Error: Nakshatras data not loaded. Please refresh the page.</div>';
            return;
        }
        
        // Apply saved theme
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
            document.getElementById('themeToggle').textContent = '☀️ Light';
        } else {
            document.getElementById('themeToggle').textContent = '🌙 Dark';
        }
        
        // Apply saved language
        document.getElementById('langToggle').textContent = currentLanguage === 'english' ? 'English' : 'தமிழ்';
        document.getElementById('searchBox').placeholder = 
            currentLanguage === 'english' ? 'Search Nakshatras...' : 'நட்சத்திரங்களைத் தேடுங்கள்...';
        
        updateStats();
        renderNakshatras();
        attachEventListeners();
    } catch (error) {
        console.error('Error initializing app:', error);
        document.getElementById('nakshatraGrid').innerHTML = 
            '<div class="no-results">Error loading app. Please check the console for details.</div>';
    }
}

// Event Listeners
function attachEventListeners() {
    document.getElementById('langToggle').addEventListener('click', toggleLanguage);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('searchBox').addEventListener('input', handleSearch);
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('quizMode').addEventListener('click', startQuiz);
    document.getElementById('flashcardMode').addEventListener('click', startFlashcards);
    document.getElementById('exitQuiz').addEventListener('click', exitQuiz);
    const exitQuizHeader = document.getElementById('exitQuizHeader');
    if (exitQuizHeader) {
        exitQuizHeader.addEventListener('click', exitQuiz);
    }
    document.getElementById('nextQuestion').addEventListener('click', nextQuizQuestion);
    document.getElementById('exitFlashcard').addEventListener('click', exitFlashcards);
    const exitFlashcardHeader = document.getElementById('exitFlashcardHeader');
    if (exitFlashcardHeader) {
        exitFlashcardHeader.addEventListener('click', exitFlashcards);
    }
    document.getElementById('nextFlashcard').addEventListener('click', () => navigateFlashcard(1));
    document.getElementById('prevFlashcard').addEventListener('click', () => navigateFlashcard(-1));
    document.getElementById('flashcard').addEventListener('click', flipFlashcard);

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Handle clicks on button or its children (emoji/text)
            const button = e.target.closest('.filter-btn');
            if (!button) return;
            
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            currentFilter = button.dataset.element;
            
            // Clear search when filter changes
            document.getElementById('searchBox').value = '';
            renderNakshatras();
        });
    });

    // Modal click outside to close
    document.getElementById('modal').addEventListener('click', (e) => {
        if (e.target.id === 'modal') closeModal();
    });
}

// Language Toggle
function toggleLanguage() {
    currentLanguage = currentLanguage === 'english' ? 'tamil' : 'english';
    localStorage.setItem('language', currentLanguage);
    document.getElementById('langToggle').textContent = currentLanguage === 'english' ? 'English' : 'தமிழ்';
    document.getElementById('searchBox').placeholder = 
        currentLanguage === 'english' ? 'Search Nakshatras...' : 'நட்சத்திரங்களைத் தேடுங்கள்...';
    renderNakshatras();
}

// Theme Toggle
function toggleTheme() {
    isDarkMode = !isDarkMode;
    localStorage.setItem('darkMode', isDarkMode);
    document.body.classList.toggle('dark-mode');
    document.getElementById('themeToggle').textContent = isDarkMode ? '☀️ Light' : '🌙 Dark';
}

// Search Functionality
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const cards = document.querySelectorAll('.nakshatra-card');
    
    if (query === '') {
        // Show all cards when search is cleared
        cards.forEach(card => {
            card.style.display = 'block';
        });
        return;
    }
    
    cards.forEach(card => {
        const name = card.dataset.name.toLowerCase();
        const tamilName = card.dataset.tamil.toLowerCase();
        
        if (name.includes(query) || tamilName.includes(query)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Render Nakshatras Grid
function renderNakshatras() {
    try {
        const grid = document.getElementById('nakshatraGrid');
        if (!grid) {
            console.error('nakshatraGrid element not found');
            return;
        }
        
        if (typeof nakshatras === 'undefined' || !Array.isArray(nakshatras)) {
            console.error('Nakshatras data is not available');
            grid.innerHTML = '<div class="no-results">Error: Nakshatras data not available</div>';
            return;
        }
        
        const filtered = currentFilter === 'all' 
            ? nakshatras 
            : nakshatras.filter(n => n.element === currentFilter);

    if (filtered.length === 0) {
        grid.innerHTML = '<div class="no-results">No Nakshatras found</div>';
        return;
    }

    grid.innerHTML = filtered.map(n => `
        <div class="nakshatra-card ${n.element}" 
             data-id="${n.number}"
             data-name="${n.name}"
             data-tamil="${n.tamil}">
            <div class="card-header">
                <div class="card-number">${n.number}</div>
                <button class="bookmark-btn" data-bookmark-id="${n.number}">
                    ${bookmarked.has(n.number) ? '⭐' : '☆'}
                </button>
            </div>
            <h3 class="card-title">${currentLanguage === 'english' ? n.name : n.tamil}</h3>
            <p class="card-subtitle">${currentLanguage === 'english' ? n.symbol : n.symbolTamil}</p>
            <div class="card-info">
                <div class="info-row">
                    <span class="info-label">${currentLanguage === 'english' ? 'Deity:' : 'தெய்வம்:'}</span>
                    <span>${currentLanguage === 'english' ? n.deity : n.deityTamil}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">${currentLanguage === 'english' ? 'Planet:' : 'கிரகம்:'}</span>
                    <span>${currentLanguage === 'english' ? n.planet : n.planetTamil}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">${currentLanguage === 'english' ? 'Element:' : 'உறுப்பு:'}</span>
                    <span class="element-badge ${n.element}">${n.element}</span>
                </div>
            </div>
        </div>
    `).join('');
    
    // Attach event listeners to cards and bookmarks
    grid.querySelectorAll('.nakshatra-card').forEach(card => {
        card.addEventListener('click', function(e) {
            // Don't open modal if clicking bookmark button
            if (!e.target.closest('.bookmark-btn')) {
                openModal(parseInt(this.dataset.id));
            }
        });
    });
    
    grid.querySelectorAll('.bookmark-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleBookmark(e, parseInt(this.dataset.bookmarkId));
        });
    });
    } catch (error) {
        console.error('Error rendering nakshatras:', error);
        const grid = document.getElementById('nakshatraGrid');
        if (grid) {
            grid.innerHTML = '<div class="no-results">Error rendering nakshatras. Please refresh the page.</div>';
        }
    }
}

// Modal Functions
function openModal(id) {
    const n = nakshatras.find(nak => nak.number === id);
    if (!n) return;

    // Mark as learned
    learned.add(id);
    localStorage.setItem('learned', JSON.stringify([...learned]));
    updateStats();

    const modalBody = document.getElementById('modalBody');
    const lang = currentLanguage;

    modalBody.innerHTML = `
        <div class="modal-header">
            <h2 class="modal-title">${lang === 'english' ? n.name : n.tamil}</h2>
            <p class="modal-subtitle">${lang === 'english' ? n.symbol : n.symbolTamil}</p>
            <span class="element-badge ${n.element}">${n.element.toUpperCase()}</span>
        </div>

        <div class="modal-section">
            <h3>📖 ${lang === 'english' ? 'Description' : 'விளக்கம்'}</h3>
            <p>${lang === 'english' ? n.description : n.descriptionTamil}</p>
        </div>

        <div class="modal-section">
            <h3>🌟 ${lang === 'english' ? 'Characteristics' : 'பண்புகள்'}</h3>
            <p>${lang === 'english' ? n.characteristics : n.characteristicsTamil}</p>
        </div>

        <div class="modal-section">
            <h3>✨ ${lang === 'english' ? 'Traits' : 'குணாதிசயங்கள்'}</h3>
            <div class="traits-grid">
                <div class="trait-box">
                    <h4>➕ ${lang === 'english' ? 'Positive' : 'நேர்மறை'}</h4>
                    <ul>
                        ${(lang === 'english' ? n.positiveTraits : n.positiveTraitsTamil)
                            .map(t => `<li>${t}</li>`).join('')}
                    </ul>
                </div>
                <div class="trait-box negative">
                    <h4>➖ ${lang === 'english' ? 'Negative' : 'எதிர்மறை'}</h4>
                    <ul>
                        ${(lang === 'english' ? n.negativeTraits : n.negativeTraitsTamil)
                            .map(t => `<li>${t}</li>`).join('')}
                    </ul>
                </div>
            </div>
        </div>

        <div class="modal-section">
            <h3>💼 ${lang === 'english' ? 'Career Paths' : 'தொழில் பாதைகள்'}</h3>
            <p>${lang === 'english' ? n.career : n.careerTamil}</p>
        </div>

        <div class="modal-section">
            <h3>🔮 ${lang === 'english' ? 'Planetary Ruler' : 'கிரக அதிபதி'}</h3>
            <p>${lang === 'english' ? n.planet : n.planetTamil}</p>
        </div>

        <div class="modal-section">
            <h3>🙏 ${lang === 'english' ? 'Presiding Deity' : 'தலைமை தெய்வம்'}</h3>
            <p>${lang === 'english' ? n.deity : n.deityTamil}</p>
        </div>
    `;

    document.getElementById('modal').classList.add('active');
}

function closeModal() {
    document.getElementById('modal').classList.remove('active');
}

// Bookmark Toggle
function toggleBookmark(event, id) {
    event.stopPropagation();
    if (bookmarked.has(id)) {
        bookmarked.delete(id);
    } else {
        bookmarked.add(id);
    }
    localStorage.setItem('bookmarked', JSON.stringify([...bookmarked]));
    updateStats();
    renderNakshatras();
}

// Update Statistics
function updateStats() {
    document.getElementById('learnedCount').textContent = learned.size;
    document.getElementById('bookmarkCount').textContent = bookmarked.size;
    const progress = (learned.size / 27) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

// Quiz Mode Functions
function startQuiz() {
    currentView = 'quiz';
    document.getElementById('mainView').style.display = 'none';
    document.getElementById('quizView').style.display = 'block';
    document.getElementById('flashcardView').style.display = 'none';
    quizState = { currentQuestion: 0, score: 0, answered: false, correctAnswer: '' };
    showQuizQuestion();
}

function showQuizQuestion() {
    const randomNak = nakshatras[Math.floor(Math.random() * nakshatras.length)];
    const otherNaks = nakshatras.filter(n => n.number !== randomNak.number);
    const wrongAnswers = [];
    
    while (wrongAnswers.length < 3) {
        const random = otherNaks[Math.floor(Math.random() * otherNaks.length)];
        if (!wrongAnswers.find(w => w.number === random.number)) {
            wrongAnswers.push(random);
        }
    }

    const allOptions = [randomNak, ...wrongAnswers].sort(() => Math.random() - 0.5);
    
    const questionTypes = [
        { 
            q: `What is the ruling planet of ${randomNak.name}?`, 
            a: randomNak.planet, 
            options: allOptions.map(n => n.planet) 
        },
        { 
            q: `What is the deity of ${randomNak.name}?`, 
            a: randomNak.deity, 
            options: allOptions.map(n => n.deity) 
        },
        { 
            q: `What element does ${randomNak.name} belong to?`, 
            a: randomNak.element, 
            options: allOptions.map(n => n.element) 
        }
    ];

    const selectedQuestion = questionTypes[Math.floor(Math.random() * questionTypes.length)];
    quizState.correctAnswer = selectedQuestion.a;

    // Remove duplicates from options, but ensure correct answer is always included
    const uniqueOptions = [...new Set(selectedQuestion.options)];
    
    // Ensure correct answer is in the list (in case of duplicates)
    if (!uniqueOptions.includes(selectedQuestion.a)) {
        uniqueOptions.push(selectedQuestion.a);
    }
    
    // Shuffle the options
    const shuffledOptions = uniqueOptions.sort(() => Math.random() - 0.5);
    
    document.getElementById('quizQuestion').textContent = selectedQuestion.q;
    const optionsContainer = document.getElementById('quizOptions');
    optionsContainer.innerHTML = shuffledOptions
        .map(opt => `<div class="quiz-option" data-answer="${String(opt).replace(/"/g, '&quot;').replace(/'/g, '&#39;')}">${opt}</div>`)
        .join('');
    
    // Attach event listeners to quiz options
    optionsContainer.querySelectorAll('.quiz-option').forEach(opt => {
        opt.addEventListener('click', function() {
            checkAnswer(this.dataset.answer);
        });
    });
    
    document.getElementById('nextQuestion').style.display = 'none';
    // Show score as "0 / 0" initially, will update after first answer
    document.getElementById('quizScore').textContent = quizState.currentQuestion === 0 
        ? 'Score: 0 / 0' 
        : `Score: ${quizState.score} / ${quizState.currentQuestion}`;
    quizState.answered = false;
}

function checkAnswer(answer) {
    if (quizState.answered) return;
    
    quizState.answered = true;
    
    // Decode HTML entities for comparison
    const decodedAnswer = answer.replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    const decodedCorrect = String(quizState.correctAnswer);
    const isCorrect = decodedAnswer === decodedCorrect;
    
    if (isCorrect) {
        quizState.score++;
    }

    const options = document.querySelectorAll('.quiz-option');
    options.forEach(opt => {
        // Compare using data-answer attribute for accuracy
        const optAnswer = opt.dataset.answer.replace(/&quot;/g, '"').replace(/&#39;/g, "'");
        if (optAnswer === decodedCorrect) {
            opt.classList.add('correct');
        }
        if (optAnswer === decodedAnswer && !isCorrect) {
            opt.classList.add('wrong');
        }
    });

    quizState.currentQuestion++;
    document.getElementById('quizScore').textContent = `Score: ${quizState.score} / ${quizState.currentQuestion}`;
    document.getElementById('nextQuestion').style.display = 'inline-block';
}

function nextQuizQuestion() {
    showQuizQuestion();
}

function exitQuiz() {
    currentView = 'main';
    document.getElementById('mainView').style.display = 'block';
    document.getElementById('quizView').style.display = 'none';
    document.getElementById('flashcardView').style.display = 'none';
    
    // Scroll to top for better UX
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Flashcard Mode Functions
function startFlashcards() {
    currentView = 'flashcard';
    document.getElementById('mainView').style.display = 'none';
    document.getElementById('quizView').style.display = 'none';
    document.getElementById('flashcardView').style.display = 'block';
    flashcardState = { currentIndex: 0, flipped: false };
    showFlashcard();
}

function showFlashcard() {
    const nak = nakshatras[flashcardState.currentIndex];
    const lang = currentLanguage;
    
    document.getElementById('flashcardQuestion').textContent = 
        lang === 'english' ? nak.name : nak.tamil;
    
    document.getElementById('flashcardAnswer').innerHTML = `
        <h3>${lang === 'english' ? nak.symbol : nak.symbolTamil}</h3>
        <p style="margin-top: 1rem;"><strong>${lang === 'english' ? 'Deity:' : 'தெய்வம்:'}</strong> 
           ${lang === 'english' ? nak.deity : nak.deityTamil}</p>
        <p><strong>${lang === 'english' ? 'Planet:' : 'கிரகம்:'}</strong> 
           ${lang === 'english' ? nak.planet : nak.planetTamil}</p>
        <p style="margin-top: 1rem; font-style: italic;">
           ${lang === 'english' ? nak.description : nak.descriptionTamil}</p>
    `;

    document.getElementById('flashcard').classList.remove('flipped');
    flashcardState.flipped = false;
}

function flipFlashcard() {
    const flashcard = document.getElementById('flashcard');
    flashcardState.flipped = !flashcardState.flipped;
    flashcard.classList.toggle('flipped');
}

function navigateFlashcard(direction) {
    flashcardState.currentIndex += direction;
    
    if (flashcardState.currentIndex < 0) {
        flashcardState.currentIndex = nakshatras.length - 1;
    } else if (flashcardState.currentIndex >= nakshatras.length) {
        flashcardState.currentIndex = 0;
    }
    
    showFlashcard();
}

function exitFlashcards() {
    currentView = 'main';
    document.getElementById('mainView').style.display = 'block';
    document.getElementById('quizView').style.display = 'none';
    document.getElementById('flashcardView').style.display = 'none';
    
    // Reset flashcard state
    flashcardState = { currentIndex: 0, flipped: false };
    
    // Scroll to top for better UX
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Initialize the app when DOM is ready
console.log('App script loaded. Ready state:', document.readyState);
console.log('Nakshatras available:', typeof nakshatras !== 'undefined' ? nakshatras.length : 'undefined');

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        console.log('DOM Content Loaded, initializing app...');
        init();
    });
} else {
    console.log('DOM already ready, initializing app...');
    init();
}
