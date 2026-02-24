const toggleBtn = document.getElementById('theme-toggle');
const htmlTag = document.documentElement;

// Function to apply theme
const applyTheme = (theme) => {
    htmlTag.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
};

// Check storage
const savedTheme = localStorage.getItem('theme') || 'light';
applyTheme(savedTheme);

toggleBtn.addEventListener('click', () => {
    const newTheme = htmlTag.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(newTheme);
});
// 2. Confirm Delete Prompt
function confirmDelete(event) {
    if (!confirm("Are you sure you want to delete this event?")) {
        event.preventDefault();
    }
}

// 3. Client-side Validation helper
const eventForm = document.querySelector('.event-form');
if (eventForm) {
    eventForm.addEventListener('submit', function(e) {
        const title = document.getElementById('title').value;
        if (title.length < 3) {
            alert("Title must be at least 3 characters long.");
            e.preventDefault();
        }
    });
}

// Auto-hide Flash Messages (Notifications)
document.addEventListener('DOMContentLoaded', () => {
    const alerts = document.querySelectorAll('.alert');
    
    alerts.forEach(alert => {
        // Set a timeout to start the fade-out effect
        setTimeout(() => {
            alert.style.opacity = '0';
            alert.style.transform = 'translateX(100px)'; // Slide out effect
            
            // Remove from DOM after transition finishes
            setTimeout(() => {
                alert.remove();
            }, 500); 
        }, 4000); // 4 seconds
    });
});

// 1. Live Search Feature
const searchInput = document.getElementById('eventSearch');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.event-card');
        
        cards.forEach(card => {
            const title = card.getAttribute('data-title');
            card.style.display = title.includes(term) ? 'block' : 'none';
        });
    });
}

// 2. Real-time Countdown Timer
function updateCountdowns() {
    const timers = document.querySelectorAll('.countdown');
    timers.forEach(timer => {
        const targetDate = new Date(timer.getAttribute('data-date')).getTime();
        const now = new Date().getTime();
        const gap = targetDate - now;

        if (gap < 0) {
            timer.innerText = "Event Passed";
            timer.style.color = "var(--text-muted)";
            return;
        }

        const d = Math.floor(gap / (1000 * 60 * 60 * 24));
        const h = Math.floor((gap % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((gap % (1000 * 60 * 60)) / (1000 * 60));
        
        timer.innerText = `${d}d ${h}h ${m}m remaining`;
    });
}
setInterval(updateCountdowns, 60000); // Update every minute
updateCountdowns();

// Function to copy the day's agenda to clipboard
function generateAgenda() {
    const cards = document.querySelectorAll('.event-card');
    let agendaText = `📅 MY EVENT AGENDA - ${new Date().toLocaleDateString()}\n`;
    agendaText += `==============================\n\n`;

    let count = 0;
    cards.forEach(card => {
        if (card.style.display !== 'none') { // Only include searched/filtered events
            const title = card.querySelector('h3').innerText;
            const date = card.querySelector('.date-label').innerText;
            const priority = card.querySelector('.priority-badge').innerText;
            
            agendaText += `🔹 ${title}\n   Time: ${date}\n   Priority: ${priority}\n\n`;
            count++;
        }
    });

    if (count === 0) {
        alert("No events found to generate an agenda!");
        return;
    }

    // Copy to clipboard
    navigator.clipboard.writeText(agendaText).then(() => {
        alert("✨ Professional Agenda copied to clipboard! You can now paste it into an email or message.");
    });
}

const priorityFilter = document.getElementById('priorityFilter');

priorityFilter.addEventListener('change', (e) => {
    const selected = e.target.value.toLowerCase();
    const cards = document.querySelectorAll('.event-card');

    cards.forEach(card => {
        const priority = card.querySelector('.priority-badge').innerText.toLowerCase();
        
        if (selected === 'all' || priority === selected) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
});

// Function to celebrate when completing a task
document.querySelectorAll('.check-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        // Only trigger if the current state is not completed (about to be checked)
        if (this.innerText.includes('⭕')) {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#6c5ce7', '#a29bfe', '#00cec9']
            });
        }
    });
});

// Add a listener to a category filter dropdown if you add one to the toolbar
function filterByCategory(selectedCategory) {
    const cards = document.querySelectorAll('.event-card');
    cards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (selectedCategory === 'All' || cat === selectedCategory) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}