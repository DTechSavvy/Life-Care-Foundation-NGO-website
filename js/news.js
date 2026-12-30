// Mobile Navigation
const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav-links');

if (burger && nav) {
    burger.addEventListener('click', () => {
        nav.classList.toggle('nav-active');
    });
}

// News Category Filter & Search
const filterBtns = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('newsSearch');
const gridCards = document.querySelectorAll('#newsGrid .news-card');
const emptyState = document.getElementById('newsEmpty');

let activeFilter = 'all';

function applyNewsFilters() {
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visibleCount = 0;

    gridCards.forEach(card => {
        const category = card.getAttribute('data-category') || '';
        const text = card.textContent.toLowerCase();
        const matchesCat = activeFilter === 'all' || category === activeFilter;
        const matchesSearch = !query || text.includes(query);

        if (matchesCat && matchesSearch) {
            card.style.display = 'flex';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });

    if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
    }
}

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter');
        applyNewsFilters();
    });
});

if (searchInput) {
    searchInput.addEventListener('input', applyNewsFilters);
}

// Article Read More Modal
document.querySelectorAll('.read-more-btn').forEach(button => {
    button.addEventListener('click', function () {
        const card = this.closest('.news-card');
        const title = card.querySelector('h2, h3').textContent;
        const metaHTML = card.querySelector('.article-meta') ? card.querySelector('.article-meta').innerHTML : '';
        const imgEl = card.querySelector('img');
        const content = card.querySelector('.full-content').innerHTML;

        const modal = document.createElement('div');
        modal.className = 'modal active';
        modal.innerHTML = `
            <div class="modal-content">
                <button type="button" class="close-modal" aria-label="Close modal">&times;</button>
                <div class="article-meta">${metaHTML}</div>
                <h3>${title}</h3>
                ${imgEl ? `<img class="modal-hero-img" src="${imgEl.src}" alt="${imgEl.alt}">` : ''}
                <div class="full-content active">${content}</div>
            </div>
        `;

        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';

        const closeModal = () => {
            modal.remove();
            document.body.style.overflow = '';
        };

        modal.querySelector('.close-modal').addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    });
});

// Story Modal Functionality
document.querySelectorAll('.story-read-more').forEach(button => {
    button.addEventListener('click', function () {
        const storyCard = this.closest('.story-card');
        const storyContent = storyCard.querySelector('.story-full').cloneNode(true);

        const modal = document.createElement('div');
        modal.className = 'story-modal active';

        const modalContent = document.createElement('div');
        modalContent.className = 'story-modal-content';

        const closeButton = document.createElement('button');
        closeButton.className = 'close-story';
        closeButton.innerHTML = '&times;';
        closeButton.setAttribute('aria-label', 'Close story');

        modalContent.appendChild(closeButton);
        modalContent.appendChild(storyContent);
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';

        const closeModal = () => {
            modal.remove();
            document.body.style.overflow = '';
        };

        closeButton.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    });
});

// Close any open modal on Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active, .story-modal.active').forEach(m => m.remove());
        document.body.style.overflow = '';
    }
});
