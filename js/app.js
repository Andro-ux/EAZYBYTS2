// Main application controller
class App {
    constructor() {
        this.currentSection = 'dashboard';
        this.isInitialized = false;
    }

    async initialize() {
        try {
            Utils.showLoading();
            
            // Wait a bit for demo data to initialize
            await new Promise(resolve => setTimeout(resolve, 100));
            
            // Initialize all components
            await this.initializeComponents();
            
            // Set up event listeners
            this.setupEventListeners();
            
            // Load initial data
            await this.loadInitialData();
            
            // Update UI
            this.updateUI();
            
            this.isInitialized = true;
            Utils.showToast('Trading simulation loaded successfully!', 'success');
            
        } catch (error) {
            console.error('Error initializing app:', error);
            Utils.showToast('Error initializing application', 'error');
        } finally {
            Utils.hideLoading();
        }
    }

    async initializeComponents() {
        // Update connection status
        this.updateConnectionStatus();

        // Initialize trading engine
        if (typeof tradingEngine !== 'undefined') {
            tradingEngine.initializeData();
        }

        // Initialize portfolio
        if (typeof portfolio !== 'undefined') {
            await portfolio.loadPortfolio();
        }

        // Initialize market data
        if (typeof marketData !== 'undefined') {
            await marketData.loadMarketData();
            await marketData.loadTopMovers('gainers');
        }

        // Initialize analytics
        if (typeof analytics !== 'undefined') {
            await analytics.loadAnalytics();
        }
    }

    updateConnectionStatus() {
        const statusElement = document.getElementById('connectionStatus');
        const textElement = document.getElementById('connectionText');
        
        if (statusElement && textElement) {
            if (api && api.isBackendAvailable) {
                statusElement.className = 'status-indicator backend-connected';
                textElement.textContent = 'Backend Connected';
            } else {
                statusElement.className = 'status-indicator backend-offline';
                textElement.textContent = 'Offline Mode';
            }
        }
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.switchSection(section);
            });
        });

        // Modal close on outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        this.switchSection('dashboard');
                        break;
                    case '2':
                        e.preventDefault();
                        this.switchSection('portfolio');
                        break;
                    case '3':
                        e.preventDefault();
                        this.switchSection('market');
                        break;
                    case '4':
                        e.preventDefault();
                        this.switchSection('analytics');
                        break;
                }
            }
        });

        // Auto-refresh data every 5 minutes
        setInterval(() => {
            this.refreshData();
        }, 5 * 60 * 1000);

        // Update market status every minute
        setInterval(() => {
            Utils.updateMarketStatus();
        }, 60 * 1000);
    }

    async loadInitialData() {
        // Load recent activity
        this.loadRecentActivity();
        
        // Update dashboard
        if (typeof tradingEngine !== 'undefined') {
            tradingEngine.updateDashboard();
        }
    }

    switchSection(sectionName) {
        // Remove active class from all sections and nav links
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        // Add active class to selected section and nav link
        const targetSection = document.getElementById(sectionName);
        const targetLink = document.querySelector(`[data-section="${sectionName}"]`);
        
        if (targetSection) {
            targetSection.classList.add('active');
        }
        if (targetLink) {
            targetLink.classList.add('active');
        }
        
        this.currentSection = sectionName;
        
        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    async loadSectionData(sectionName) {
        switch (sectionName) {
            case 'dashboard':
                await this.loadDashboardData();
                break;
            case 'portfolio':
                await this.loadPortfolioData();
                break;
            case 'market':
                await this.loadMarketData();
                break;
            case 'analytics':
                await this.loadAnalyticsData();
                break;
        }
    }

    async loadDashboardData() {
        try {
            // Load top movers
            if (typeof marketData !== 'undefined') {
                await marketData.loadTopMovers('gainers');
            }
            
            // Load recent activity
            this.loadRecentActivity();
            
            // Update portfolio summary
            if (typeof tradingEngine !== 'undefined') {
                tradingEngine.updateDashboard();
            }
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    async loadPortfolioData() {
        try {
            if (typeof portfolio !== 'undefined') {
                await portfolio.loadPortfolio();
            }
        } catch (error) {
            console.error('Error loading portfolio data:', error);
        }
    }

    async loadMarketData() {
        try {
            if (typeof marketData !== 'undefined') {
                await marketData.loadMarketData();
                marketData.renderMarketSummary();
            }
        } catch (error) {
            console.error('Error loading market data:', error);
        }
    }

    async loadAnalyticsData() {
        try {
            if (typeof analytics !== 'undefined') {
                await analytics.loadAnalytics();
            }
        } catch (error) {
            console.error('Error loading analytics data:', error);
        }
    }

    loadRecentActivity() {
        const activityList = document.getElementById('recentActivity');
        if (!activityList) return;

        const trades = Storage.get('trades', []);
        const recentTrades = trades
            .sort((a, b) => new Date(b.executedAt) - new Date(a.executedAt))
            .slice(0, 5);

        if (recentTrades.length === 0) {
            activityList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-history"></i>
                    <p>No recent activity</p>
                </div>
            `;
            return;
        }

        activityList.innerHTML = recentTrades.map(trade => {
            const sideClass = trade.side === 'buy' ? 'buy' : 'sell';
            const sideIcon = trade.side === 'buy' ? 'arrow-up' : 'arrow-down';
            
            return `
                <div class="activity-item">
                    <div class="activity-main">
                        <div class="activity-icon ${sideClass}">
                            <i class="fas fa-${sideIcon}"></i>
                        </div>
                        <div class="activity-details">
                            <div class="activity-symbol">${trade.symbol}</div>
                            <div class="activity-description">
                                ${trade.side.toUpperCase()} ${trade.quantity} shares @ ${Utils.formatCurrency(trade.price)}
                            </div>
                        </div>
                    </div>
                    <div class="activity-side">
                        <div class="activity-value">${Utils.formatCurrency(trade.totalValue)}</div>
                        <div class="activity-time">${Utils.formatDate(trade.executedAt)}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    async refreshData() {
        try {
            // Refresh market data
            if (typeof marketData !== 'undefined') {
                await marketData.refreshMarketData();
            }
            
            // Refresh portfolio
            if (typeof tradingEngine !== 'undefined') {
                await tradingEngine.refreshPortfolio();
            }
            
            // Refresh analytics
            if (typeof analytics !== 'undefined') {
                await analytics.loadAnalytics();
            }
            
        } catch (error) {
            console.error('Error refreshing data:', error);
        }
    }

    updateUI() {
        // Update market status
        Utils.updateMarketStatus();
        
        // Update user balance
        const userBalance = Storage.get('userBalance', 10000);
        document.querySelector('.user-balance').textContent = Utils.formatCurrency(userBalance);
    }

    // Public methods for external access
    getCurrentSection() {
        return this.currentSection;
    }

    isAppInitialized() {
        return this.isInitialized;
    }

    async restart() {
        this.isInitialized = false;
        await this.initialize();
    }
}

// Global functions
function switchToSection(sectionName) {
    if (typeof app !== 'undefined') {
        app.switchSection(sectionName);
    }
}

function refreshAllData() {
    if (typeof app !== 'undefined') {
        app.refreshData();
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    // Create global app instance
    window.app = new App();
    
    // Initialize the application
    await app.initialize();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && typeof app !== 'undefined' && app.isAppInitialized()) {
        // Refresh data when page becomes visible
        app.refreshData();
    }
});

// Handle window resize
window.addEventListener('resize', Utils.debounce(() => {
    // Redraw charts if they exist
    if (typeof analytics !== 'undefined' && analytics.charts) {
        Object.values(analytics.charts).forEach(chart => {
            if (chart && typeof chart.resize === 'function') {
                chart.resize();
            }
        });
    }
}, 250));

// Export for global access
window.App = App;
