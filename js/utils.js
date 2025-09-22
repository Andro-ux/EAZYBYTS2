// Utility Functions
class Utils {
    static formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    static formatNumber(number, decimals = 2) {
        return new Intl.NumberFormat('en-US', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(number);
    }

    static formatPercentage(value) {
        return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
    }

    static formatVolume(volume) {
        if (volume >= 1e9) {
            return (volume / 1e9).toFixed(1) + 'B';
        } else if (volume >= 1e6) {
            return (volume / 1e6).toFixed(1) + 'M';
        } else if (volume >= 1e3) {
            return (volume / 1e3).toFixed(1) + 'K';
        }
        return volume.toString();
    }

    static formatMarketCap(marketCap) {
        if (marketCap >= 1e12) {
            return '$' + (marketCap / 1e12).toFixed(1) + 'T';
        } else if (marketCap >= 1e9) {
            return '$' + (marketCap / 1e9).toFixed(1) + 'B';
        } else if (marketCap >= 1e6) {
            return '$' + (marketCap / 1e6).toFixed(1) + 'M';
        }
        return '$' + marketCap.toString();
    }

    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    static throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    static showToast(message, type = 'info', duration = 3000) {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-${this.getToastIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        toastContainer.appendChild(toast);
        
        // Auto remove after duration
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, duration);
    }

    static getToastIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    static showLoading() {
        const overlay = document.getElementById('loadingOverlay');
        overlay.style.display = 'flex';
    }

    static hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        overlay.style.display = 'none';
    }

    static validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    }

    static validateSymbol(symbol) {
        return /^[A-Z]{1,5}$/.test(symbol);
    }

    static calculatePercentageChange(oldValue, newValue) {
        if (oldValue === 0) return 0;
        return ((newValue - oldValue) / oldValue) * 100;
    }

    static calculatePortfolioValue(positions) {
        return positions.reduce((total, position) => {
            return total + (position.shares * position.currentPrice);
        }, 0);
    }

    static calculatePnL(positions) {
        return positions.reduce((total, position) => {
            const costBasis = position.shares * position.avgPrice;
            const currentValue = position.shares * position.currentPrice;
            return total + (currentValue - costBasis);
        }, 0);
    }

    static getRandomColor() {
        const colors = [
            '#667eea', '#764ba2', '#f093fb', '#f5576c',
            '#4facfe', '#00f2fe', '#43e97b', '#38f9d7',
            '#ffecd2', '#fcb69f', '#a8edea', '#fed6e3'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    static formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    }

    static formatDateShort(date) {
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric'
        }).format(new Date(date));
    }

    static isMarketOpen() {
        const now = new Date();
        const day = now.getDay();
        const hour = now.getHours();
        const minute = now.getMinutes();
        const time = hour * 60 + minute;
        
        // Market is closed on weekends
        if (day === 0 || day === 6) return false;
        
        // Market hours: 9:30 AM - 4:00 PM EST (simplified)
        const marketOpen = 9 * 60 + 30; // 9:30 AM
        const marketClose = 16 * 60; // 4:00 PM
        
        return time >= marketOpen && time <= marketClose;
    }

    static getMarketStatus() {
        return this.isMarketOpen() ? 'open' : 'closed';
    }

    static updateMarketStatus() {
        const statusElement = document.querySelector('.market-status');
        const indicatorElement = document.querySelector('.status-indicator');
        
        if (this.isMarketOpen()) {
            statusElement.textContent = 'Market Open';
            statusElement.className = 'market-status';
            indicatorElement.className = 'status-indicator market-open';
        } else {
            statusElement.textContent = 'Market Closed';
            statusElement.className = 'market-status closed';
            indicatorElement.className = 'status-indicator market-closed';
        }
    }

    static copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showToast('Copied to clipboard!', 'success');
        }).catch(() => {
            this.showToast('Failed to copy to clipboard', 'error');
        });
    }

    static downloadCSV(data, filename) {
        const csv = this.convertToCSV(data);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    static convertToCSV(data) {
        if (!data.length) return '';
        
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
        ].join('\n');
        
        return csvContent;
    }

    static generateRandomPrice(basePrice, volatility = 0.02) {
        const change = (Math.random() - 0.5) * 2 * volatility;
        return basePrice * (1 + change);
    }

    static simulatePriceMovement(currentPrice, trend = 0, volatility = 0.01) {
        const randomChange = (Math.random() - 0.5) * 2 * volatility;
        const trendChange = trend * volatility;
        const totalChange = randomChange + trendChange;
        return currentPrice * (1 + totalChange);
    }
}

// Local Storage Helper
class Storage {
    static set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    }

    static get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return defaultValue;
        }
    }

    static remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error('Error removing from localStorage:', error);
        }
    }

    static clear() {
        try {
            localStorage.clear();
        } catch (error) {
            console.error('Error clearing localStorage:', error);
        }
    }
}

// Event Handlers
class EventHandlers {
    static handleOrderTypeChange() {
        const orderType = document.getElementById('orderType').value;
        const limitPriceGroup = document.getElementById('limitPriceGroup');
        
        if (orderType === 'limit') {
            limitPriceGroup.style.display = 'block';
        } else {
            limitPriceGroup.style.display = 'none';
        }
    }

    static handleTabClick(event) {
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        
        const type = event.target.dataset.type;
        // Update content based on tab
        if (type === 'gainers') {
            MarketData.loadTopMovers('gainers');
        } else if (type === 'losers') {
            MarketData.loadTopMovers('losers');
        }
    }

    static handleFilterChange() {
        const marketCapFilter = document.getElementById('marketCapFilter').value;
        const sectorFilter = document.getElementById('sectorFilter').value;
        
        MarketData.filterStocks(marketCapFilter, sectorFilter);
    }

    static handleSearchInput() {
        const searchTerm = document.getElementById('stockSearch').value.toLowerCase();
        MarketData.searchStocks(searchTerm);
    }

    static handleDateRangeChange() {
        const dateRange = document.getElementById('dateRange').value;
        Analytics.updateCharts(dateRange);
    }

    static handleTradeHistoryFilter(event) {
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => btn.classList.remove('active'));
        event.target.classList.add('active');
        
        const filter = event.target.dataset.filter;
        Analytics.filterTradeHistory(filter);
    }
}

// Initialize utility functions
document.addEventListener('DOMContentLoaded', function() {
    // Update market status
    Utils.updateMarketStatus();
    
    // Update market status every minute
    setInterval(() => {
        Utils.updateMarketStatus();
    }, 60000);
    
    // Add event listeners
    document.getElementById('orderType').addEventListener('change', EventHandlers.handleOrderTypeChange);
    
    // Tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', EventHandlers.handleTabClick);
    });
    
    // Filter controls
    document.getElementById('marketCapFilter').addEventListener('change', EventHandlers.handleFilterChange);
    document.getElementById('sectorFilter').addEventListener('change', EventHandlers.handleFilterChange);
    
    // Search input with debounce
    const debouncedSearch = Utils.debounce(EventHandlers.handleSearchInput, 300);
    document.getElementById('stockSearch').addEventListener('input', debouncedSearch);
    
    // Date range
    document.getElementById('dateRange').addEventListener('change', EventHandlers.handleDateRangeChange);
    
    // Trade history filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', EventHandlers.handleTradeHistoryFilter);
    });
});

