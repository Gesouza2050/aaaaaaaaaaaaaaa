/**
 * User Feedback Collection and Visualization App
 * A complete vanilla JavaScript application for collecting user feedback
 * with real-time chart visualization and filtering capabilities
 */

class FeedbackApp {
    constructor() {
        this.feedbacks = [];
        this.chart = null;
        this.currentFilter = 'all';
        
        // Initialize the application
        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.loadFeedbacks();
        this.setupEventListeners();
        this.setupStarRating();
        this.setupCharCounter();
        this.renderFeedbacks();
        this.renderChart();
        this.updateStats();
    }

    /**
     * Load feedbacks from localStorage
     */
    loadFeedbacks() {
        try {
            const stored = localStorage.getItem('feedbacks');
            this.feedbacks = stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error loading feedbacks:', error);
            this.feedbacks = [];
        }
    }

    /**
     * Save feedbacks to localStorage
     */
    saveFeedbacks() {
        try {
            localStorage.setItem('feedbacks', JSON.stringify(this.feedbacks));
        } catch (error) {
            console.error('Error saving feedbacks:', error);
            this.showErrorMessage('Erro ao salvar os dados. Verifique se o localStorage está disponível.');
        }
    }

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Form submission
        const form = document.getElementById('feedbackForm');
        form.addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Filter change
        const filter = document.getElementById('ratingFilter');
        filter.addEventListener('change', (e) => this.handleFilterChange(e));

        // Clear all button
        const clearBtn = document.getElementById('clearAllBtn');
        clearBtn.addEventListener('click', () => this.showConfirmModal());

        // Modal controls
        this.setupModalListeners();

        // Real-time validation
        this.setupFormValidation();
    }

    /**
     * Setup modal event listeners
     */
    setupModalListeners() {
        // Success modal
        const successModal = document.getElementById('successModal');
        const closeSuccessModal = successModal.querySelector('.close-modal');
        closeSuccessModal.addEventListener('click', () => this.hideModal(successModal));

        // Confirm modal
        const confirmModal = document.getElementById('confirmModal');
        const confirmClear = document.getElementById('confirmClear');
        const cancelClear = document.getElementById('cancelClear');
        
        confirmClear.addEventListener('click', () => this.clearAllFeedbacks());
        cancelClear.addEventListener('click', () => this.hideModal(confirmModal));

        // Close modals on outside click
        [successModal, confirmModal].forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal);
                }
            });
        });

        // Close modals on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideModal(successModal);
                this.hideModal(confirmModal);
            }
        });
    }

    /**
     * Setup form validation
     */
    setupFormValidation() {
        const nameInput = document.getElementById('userName');
        const commentInput = document.getElementById('comment');

        nameInput.addEventListener('blur', () => this.validateName());
        nameInput.addEventListener('input', () => this.clearError('nameError'));
        
        commentInput.addEventListener('input', () => this.updateCharCounter());
    }

    /**
     * Setup interactive star rating
     */
    setupStarRating() {
        const stars = document.querySelectorAll('.star');
        const ratingInput = document.getElementById('rating');
        const ratingText = document.getElementById('ratingText');

        const ratingTexts = {
            1: 'Muito insatisfeito 😞',
            2: 'Insatisfeito 😕',
            3: 'Neutro 😐',
            4: 'Satisfeito 😊',
            5: 'Muito satisfeito 😍'
        };

        stars.forEach((star, index) => {
            star.addEventListener('mouseenter', () => {
                this.highlightStars(index + 1);
            });

            star.addEventListener('mouseleave', () => {
                const currentRating = parseInt(ratingInput.value) || 0;
                this.highlightStars(currentRating);
            });

            star.addEventListener('click', () => {
                const rating = index + 1;
                ratingInput.value = rating;
                ratingText.textContent = ratingTexts[rating];
                this.highlightStars(rating);
                this.clearError('ratingError');
            });
        });
    }

    /**
     * Highlight stars up to the given rating
     */
    highlightStars(rating) {
        const stars = document.querySelectorAll('.star');
        stars.forEach((star, index) => {
            star.classList.toggle('active', index < rating);
        });
    }

    /**
     * Setup character counter for comment field
     */
    setupCharCounter() {
        const commentInput = document.getElementById('comment');
        const charCount = document.getElementById('charCount');

        commentInput.addEventListener('input', () => {
            charCount.textContent = commentInput.value.length;
        });
    }

    /**
     * Update character counter
     */
    updateCharCounter() {
        const commentInput = document.getElementById('comment');
        const charCount = document.getElementById('charCount');
        charCount.textContent = commentInput.value.length;
    }

    /**
     * Handle form submission
     */
    handleFormSubmit(e) {
        e.preventDefault();

        if (!this.validateForm()) {
            return;
        }

        const formData = new FormData(e.target);
        const feedback = {
            id: Date.now(),
            userName: formData.get('userName').trim(),
            rating: parseInt(formData.get('rating')),
            comment: formData.get('comment').trim(),
            timestamp: new Date().toISOString(),
            date: new Date().toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        this.addFeedback(feedback);
        this.resetForm();
        this.showSuccessModal();
    }

    /**
     * Validate the entire form
     */
    validateForm() {
        let isValid = true;

        // Validate name
        if (!this.validateName()) {
            isValid = false;
        }

        // Validate rating
        if (!this.validateRating()) {
            isValid = false;
        }

        return isValid;
    }

    /**
     * Validate name field
     */
    validateName() {
        const nameInput = document.getElementById('userName');
        const name = nameInput.value.trim();
        
        if (!name) {
            this.showError('nameError', 'Nome é obrigatório');
            return false;
        }
        
        if (name.length < 2) {
            this.showError('nameError', 'Nome deve ter pelo menos 2 caracteres');
            return false;
        }
        
        if (name.length > 50) {
            this.showError('nameError', 'Nome deve ter no máximo 50 caracteres');
            return false;
        }

        this.clearError('nameError');
        return true;
    }

    /**
     * Validate rating field
     */
    validateRating() {
        const rating = document.getElementById('rating').value;
        
        if (!rating) {
            this.showError('ratingError', 'Avaliação é obrigatória');
            return false;
        }

        this.clearError('ratingError');
        return true;
    }

    /**
     * Show validation error
     */
    showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }

    /**
     * Clear validation error
     */
    clearError(elementId) {
        const errorElement = document.getElementById(elementId);
        errorElement.classList.remove('show');
    }

    /**
     * Add feedback to the collection
     */
    addFeedback(feedback) {
        this.feedbacks.unshift(feedback); // Add to beginning for newest first
        this.saveFeedbacks();
        this.renderFeedbacks();
        this.renderChart();
        this.updateStats();
    }

    /**
     * Reset the form
     */
    resetForm() {
        document.getElementById('feedbackForm').reset();
        document.getElementById('ratingText').textContent = 'Selecione uma avaliação';
        this.highlightStars(0);
        this.updateCharCounter();
        this.clearError('nameError');
        this.clearError('ratingError');
    }

    /**
     * Handle filter change
     */
    handleFilterChange(e) {
        this.currentFilter = e.target.value;
        this.renderFeedbacks();
        this.updateStats();
    }

    /**
     * Filter feedbacks based on current filter
     */
    getFilteredFeedbacks() {
        if (this.currentFilter === 'all') {
            return this.feedbacks;
        }
        
        if (this.currentFilter === '4-5') {
            return this.feedbacks.filter(feedback => feedback.rating >= 4);
        }
        
        const rating = parseInt(this.currentFilter);
        return this.feedbacks.filter(feedback => feedback.rating === rating);
    }

    /**
     * Render feedback list
     */
    renderFeedbacks() {
        const feedbackList = document.getElementById('feedbackList');
        const filteredFeedbacks = this.getFilteredFeedbacks();

        if (filteredFeedbacks.length === 0) {
            feedbackList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>${this.feedbacks.length === 0 ? 'Nenhum feedback ainda' : 'Nenhum feedback encontrado'}</h3>
                    <p>${this.feedbacks.length === 0 ? 'Seja o primeiro a compartilhar sua experiência!' : 'Tente ajustar os filtros para ver mais feedbacks.'}</p>
                </div>
            `;
            return;
        }

        feedbackList.innerHTML = filteredFeedbacks.map(feedback => `
            <div class="feedback-item">
                <div class="feedback-header">
                    <div class="feedback-user">
                        <i class="fas fa-user-circle"></i>
                        ${this.escapeHtml(feedback.userName)}
                    </div>
                    <div class="feedback-rating">
                        <span class="feedback-stars">${'★'.repeat(feedback.rating)}</span>
                        <span class="feedback-number">${feedback.rating}</span>
                    </div>
                </div>
                <div class="feedback-date">
                    <i class="fas fa-clock"></i>
                    ${feedback.date}
                </div>
                ${feedback.comment ? `
                    <div class="feedback-comment">
                        "${this.escapeHtml(feedback.comment)}"
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Render chart using Chart.js
     */
    renderChart() {
        const ctx = document.getElementById('ratingsChart').getContext('2d');
        
        // Calculate rating distribution
        const ratingCounts = [0, 0, 0, 0, 0]; // Index 0 = 1 star, Index 4 = 5 stars
        
        this.feedbacks.forEach(feedback => {
            ratingCounts[feedback.rating - 1]++;
        });

        // Destroy existing chart if it exists
        if (this.chart) {
            this.chart.destroy();
        }

        // Create new chart
        this.chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['1 ⭐', '2 ⭐⭐', '3 ⭐⭐⭐', '4 ⭐⭐⭐⭐', '5 ⭐⭐⭐⭐⭐'],
                datasets: [{
                    label: 'Número de Avaliações',
                    data: ratingCounts,
                    backgroundColor: [
                        'rgba(239, 68, 68, 0.8)',   // Red for 1 star
                        'rgba(245, 158, 11, 0.8)',  // Orange for 2 stars
                        'rgba(245, 158, 11, 0.8)',  // Orange for 3 stars
                        'rgba(34, 197, 94, 0.8)',   // Green for 4 stars
                        'rgba(16, 185, 129, 0.8)'   // Green for 5 stars
                    ],
                    borderColor: [
                        'rgba(239, 68, 68, 1)',
                        'rgba(245, 158, 11, 1)',
                        'rgba(245, 158, 11, 1)',
                        'rgba(34, 197, 94, 1)',
                        'rgba(16, 185, 129, 1)'
                    ],
                    borderWidth: 2,
                    borderRadius: 8,
                    borderSkipped: false,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        borderColor: '#667eea',
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                const count = context.parsed.y;
                                const total = ratingCounts.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
                                return `${count} avaliações (${percentage}%)`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1,
                            color: '#6b7280'
                        },
                        grid: {
                            color: 'rgba(229, 231, 235, 0.5)'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#6b7280'
                        },
                        grid: {
                            color: 'rgba(229, 231, 235, 0.5)'
                        }
                    }
                },
                animation: {
                    duration: 1000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }

    /**
     * Update statistics
     */
    updateStats() {
        const totalElement = document.getElementById('totalFeedbacks');
        const averageElement = document.getElementById('averageRating');
        const filteredElement = document.getElementById('filteredCount');

        const filteredFeedbacks = this.getFilteredFeedbacks();

        // Total feedbacks
        totalElement.textContent = this.feedbacks.length;

        // Average rating
        if (this.feedbacks.length > 0) {
            const average = this.feedbacks.reduce((sum, feedback) => sum + feedback.rating, 0) / this.feedbacks.length;
            averageElement.textContent = average.toFixed(1);
        } else {
            averageElement.textContent = '0.0';
        }

        // Filtered count
        filteredElement.textContent = filteredFeedbacks.length;

        // Animate numbers
        this.animateNumbers();
    }

    /**
     * Animate statistics numbers
     */
    animateNumbers() {
        const statNumbers = document.querySelectorAll('.stat-number');
        statNumbers.forEach(element => {
            element.style.transform = 'scale(1.1)';
            setTimeout(() => {
                element.style.transform = 'scale(1)';
            }, 200);
        });
    }

    /**
     * Show success modal
     */
    showSuccessModal() {
        const modal = document.getElementById('successModal');
        modal.classList.add('show');
        
        // Auto-close after 3 seconds
        setTimeout(() => {
            this.hideModal(modal);
        }, 3000);
    }

    /**
     * Show confirmation modal
     */
    showConfirmModal() {
        if (this.feedbacks.length === 0) {
            return;
        }
        
        const modal = document.getElementById('confirmModal');
        modal.classList.add('show');
    }

    /**
     * Hide modal
     */
    hideModal(modal) {
        modal.classList.remove('show');
    }

    /**
     * Clear all feedbacks
     */
    clearAllFeedbacks() {
        this.feedbacks = [];
        this.saveFeedbacks();
        this.renderFeedbacks();
        this.renderChart();
        this.updateStats();
        
        const modal = document.getElementById('confirmModal');
        this.hideModal(modal);
        
        // Show success message
        this.showTemporaryMessage('Todos os feedbacks foram removidos com sucesso!', 'success');
    }

    /**
     * Show temporary message
     */
    showTemporaryMessage(message, type = 'info') {
        const messageElement = document.createElement('div');
        messageElement.className = `temp-message temp-message-${type}`;
        messageElement.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;
        
        // Style the message
        Object.assign(messageElement.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'success' ? '#10b981' : '#3b82f6',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '0.5rem',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
            zIndex: '1001',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            animation: 'slideInRight 0.3s ease-out'
        });

        document.body.appendChild(messageElement);

        // Remove after 3 seconds
        setTimeout(() => {
            messageElement.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.parentNode.removeChild(messageElement);
                }
            }, 300);
        }, 3000);
    }

    /**
     * Show error message for system errors
     */
    showErrorMessage(message) {
        this.showTemporaryMessage(message, 'error');
    }
}

// Animation keyframes for temporary messages
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
`;
document.head.appendChild(style);

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FeedbackApp();
});

// Service Worker registration for PWA capabilities (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Handle online/offline status
window.addEventListener('online', () => {
    console.log('App is back online');
});

window.addEventListener('offline', () => {
    console.log('App is offline');
});

// Performance monitoring
window.addEventListener('load', () => {
    setTimeout(() => {
        const perfData = performance.getEntriesByType('navigation')[0];
        console.log('Page load time:', perfData.loadEventEnd - perfData.loadEventStart);
    }, 0);
});
