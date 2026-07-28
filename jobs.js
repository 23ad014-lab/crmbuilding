/* =============================================
   PLACENET CONSULTANTS — JOBS FILTER LOGIC JS
   ============================================= */

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('jobSearchInput');
    const industryCheckboxes = document.querySelectorAll('.industry-checkbox');
    const locationTypeCheckboxes = document.querySelectorAll('.location-type-checkbox');
    const cards = document.querySelectorAll('.uni-card-3d');
    const countEl = document.querySelector('.results-header strong');

    function filterJobs() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        
        const checkedIndustries = Array.from(industryCheckboxes)
            .filter(cb => cb.checked)
            .map(cb => cb.value.toLowerCase());

        const checkedLocationTypes = Array.from(locationTypeCheckboxes)
            .filter(cb => cb.checked)
            .map(cb => cb.value.toLowerCase());

        let visibleCount = 0;

        cards.forEach(card => {
            const title = card.querySelector('h3').textContent.toLowerCase();
            const industry = card.querySelector('.country-tag').textContent.toLowerCase().trim();
            const location = card.querySelector('.location').textContent.toLowerCase();
            const skills = card.querySelector('.stat-item:nth-child(2) .stat-val').textContent.toLowerCase();
            const locationType = card.dataset.locationType || 'local';

            const matchesSearch = title.includes(searchTerm) || 
                                  location.includes(searchTerm) || 
                                  skills.includes(searchTerm);
            
            const matchesIndustry = checkedIndustries.length === 0 || checkedIndustries.includes(industry);
            const matchesLocationType = checkedLocationTypes.length === 0 || checkedLocationTypes.includes(locationType);

            if (matchesSearch && matchesIndustry && matchesLocationType) {
                card.style.display = 'block';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        if (countEl) {
            countEl.textContent = visibleCount;
        }
    }

    // Auto-filter on text input
    if (searchInput) {
        searchInput.addEventListener('input', filterJobs);
    }
    
    // Auto-filter on industry checkbox state change
    industryCheckboxes.forEach(cb => {
        cb.addEventListener('change', filterJobs);
    });

    // Auto-filter on location type checkbox state change
    locationTypeCheckboxes.forEach(cb => {
        cb.addEventListener('change', filterJobs);
    });

    // Handle "Apply Filters" button click
    const applyBtn = document.getElementById('applyFiltersBtn');
    if (applyBtn) {
        applyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            filterJobs();
        });
    }

    // Initial filter run
    filterJobs();
});
