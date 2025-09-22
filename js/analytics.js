// Analytics and reporting
class Analytics {
    constructor() {
        this.charts = {};
        this.performanceData = [];
        this.tradeHistory = [];
        this.currentDateRange = '1m';
    }

    async loadAnalytics() {
        try {
            Utils.showLoading();
            
            // Load performance data
            this.performanceData = await api.getPerformanceData(this.currentDateRange);
            
            // Load trade history
            this.tradeHistory = await api.getTradeHistory();
            
            // Load analytics
            this.analytics = await api.getPortfolioAnalytics(this.currentDateRange);
            
            // Render charts and data
            this.renderPerformanceChart();
            this.renderAllocationChart();
            this.renderTradeHistory();
            this.renderRiskMetrics();
            
        } catch (error) {
            console.error('Error loading analytics:', error);
            // Use mock data as fallback
            this.analytics = this.getMockAnalytics();
            this.performanceData = this.getMockPerformanceData(this.currentDateRange);
            this.tradeHistory = Storage.get('trades', []);
            
            this.renderPerformanceChart();
            this.renderAllocationChart();
            this.renderTradeHistory();
            this.renderRiskMetrics();
        } finally {
            Utils.hideLoading();
        }
    }

    renderPerformanceChart() {
        const ctx = document.getElementById('performanceChart');
        if (!ctx) return;

        // Destroy existing chart if it exists
        if (this.charts.performance) {
            this.charts.performance.destroy();
        }

        const labels = this.performanceData.map(d => Utils.formatDateShort(d.date));
        const values = this.performanceData.map(d => d.value);
        const returns = this.performanceData.map(d => d.return);

        this.charts.performance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Portfolio Value',
                    data: values,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        ticks: {
                            callback: function(value) {
                                return Utils.formatCurrency(value);
                            }
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    }

    renderAllocationChart() {
        const ctx = document.getElementById('allocationChart');
        if (!ctx) return;

        // Destroy existing chart if it exists
        if (this.charts.allocation) {
            this.charts.allocation.destroy();
        }

        // Get portfolio positions
        const positions = Storage.get('portfolio', []);
        if (positions.length === 0) {
            ctx.parentElement.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-pie"></i>
                    <p>No positions to display</p>
                </div>
            `;
            return;
        }

        const labels = positions.map(p => p.symbol);
        const data = positions.map(p => p.shares * p.currentPrice);
        const colors = positions.map(() => Utils.getRandomColor());

        this.charts.allocation = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }

    renderTradeHistory() {
        const historyList = document.getElementById('tradeHistory');
        if (!historyList) return;

        if (this.tradeHistory.length === 0) {
            historyList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-history"></i>
                    <p>No trades yet</p>
                </div>
            `;
            return;
        }

        // Sort by date (newest first)
        const sortedTrades = [...this.tradeHistory].sort((a, b) => 
            new Date(b.executedAt) - new Date(a.executedAt)
        );

        historyList.innerHTML = sortedTrades.map(trade => {
            const sideClass = trade.side === 'buy' ? 'buy' : 'sell';
            const sideIcon = trade.side === 'buy' ? 'arrow-up' : 'arrow-down';
            
            return `
                <div class="history-item">
                    <div class="history-main">
                        <div class="history-icon ${sideClass}">
                            <i class="fas fa-${sideIcon}"></i>
                        </div>
                        <div class="history-details">
                            <div class="history-symbol">${trade.symbol}</div>
                            <div class="history-description">
                                ${trade.side.toUpperCase()} ${trade.quantity} shares @ ${Utils.formatCurrency(trade.price)}
                            </div>
                        </div>
                    </div>
                    <div class="history-side">
                        <div class="history-value">${Utils.formatCurrency(trade.totalValue)}</div>
                        <div class="history-time">${Utils.formatDate(trade.executedAt)}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    renderRiskMetrics() {
        const riskMetrics = document.querySelector('.risk-metrics');
        if (!riskMetrics) return;

        const metrics = [
            { label: 'Sharpe Ratio', value: this.analytics.sharpeRatio?.toFixed(2) || 'N/A' },
            { label: 'Max Drawdown', value: `${this.analytics.maxDrawdown?.toFixed(1) || 'N/A'}%` },
            { label: 'Volatility', value: `${this.analytics.volatility?.toFixed(1) || 'N/A'}%` },
            { label: 'Beta', value: this.analytics.beta?.toFixed(2) || 'N/A' }
        ];

        riskMetrics.innerHTML = metrics.map(metric => `
            <div class="metric">
                <span class="metric-label">${metric.label}</span>
                <span class="metric-value">${metric.value}</span>
            </div>
        `).join('');
    }

    filterTradeHistory(filter) {
        const historyList = document.getElementById('tradeHistory');
        if (!historyList) return;

        let filteredTrades = [...this.tradeHistory];
        
        if (filter !== 'all') {
            filteredTrades = filteredTrades.filter(trade => trade.side === filter);
        }

        // Sort by date (newest first)
        filteredTrades.sort((a, b) => new Date(b.executedAt) - new Date(a.executedAt));

        historyList.innerHTML = filteredTrades.map(trade => {
            const sideClass = trade.side === 'buy' ? 'buy' : 'sell';
            const sideIcon = trade.side === 'buy' ? 'arrow-up' : 'arrow-down';
            
            return `
                <div class="history-item">
                    <div class="history-main">
                        <div class="history-icon ${sideClass}">
                            <i class="fas fa-${sideIcon}"></i>
                        </div>
                        <div class="history-details">
                            <div class="history-symbol">${trade.symbol}</div>
                            <div class="history-description">
                                ${trade.side.toUpperCase()} ${trade.quantity} shares @ ${Utils.formatCurrency(trade.price)}
                            </div>
                        </div>
                    </div>
                    <div class="history-side">
                        <div class="history-value">${Utils.formatCurrency(trade.totalValue)}</div>
                        <div class="history-time">${Utils.formatDate(trade.executedAt)}</div>
                    </div>
                </div>
            `;
        }).join('');
    }

    async updateCharts(dateRange) {
        this.currentDateRange = dateRange;
        await this.loadAnalytics();
    }

    generateReport() {
        const portfolio = Storage.get('portfolio', []);
        const trades = Storage.get('trades', []);
        const analytics = this.analytics;

        const reportData = {
            'Report Date': new Date().toLocaleDateString(),
            'Total Positions': portfolio.length,
            'Total Trades': trades.length,
            'Portfolio Value': Utils.formatCurrency(analytics.totalValue || 0),
            'Total Return': Utils.formatCurrency(analytics.totalPnL || 0),
            'Return %': Utils.formatPercentage(analytics.totalReturnPercent || 0),
            'Sharpe Ratio': analytics.sharpeRatio?.toFixed(2) || 'N/A',
            'Max Drawdown': `${analytics.maxDrawdown?.toFixed(1) || 'N/A'}%`,
            'Volatility': `${analytics.volatility?.toFixed(1) || 'N/A'}%`,
            'Beta': analytics.beta?.toFixed(2) || 'N/A'
        };

        Utils.downloadCSV([reportData], `trading_report_${new Date().toISOString().split('T')[0]}.csv`);
        Utils.showToast('Report generated successfully', 'success');
    }

    exportReport() {
        this.generateReport();
    }

    getMockAnalytics() {
        return {
            totalReturn: 1250.00,
            totalReturnPercent: 14.71,
            sharpeRatio: 1.25,
            maxDrawdown: -8.5,
            volatility: 12.3,
            beta: 0.95,
            alpha: 2.1,
            winRate: 65.5,
            avgWin: 125.50,
            avgLoss: -85.30,
            profitFactor: 1.45
        };
    }

    getMockPerformanceData(dateRange) {
        const days = this.getDaysForRange(dateRange);
        const data = [];
        let baseValue = 10000;
        
        for (let i = 0; i < days; i++) {
            const change = (Math.random() - 0.5) * 0.02; // 2% daily volatility
            baseValue *= (1 + change);
            data.push({
                date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000).toISOString(),
                value: baseValue,
                return: ((baseValue - 10000) / 10000) * 100
            });
        }
        
        return data;
    }

    getDaysForRange(dateRange) {
        const ranges = {
            '1d': 1,
            '1w': 7,
            '1m': 30,
            '3m': 90,
            '1y': 365
        };
        return ranges[dateRange] || 30;
    }

    getPerformanceStats() {
        if (this.performanceData.length === 0) return null;

        const firstValue = this.performanceData[0].value;
        const lastValue = this.performanceData[this.performanceData.length - 1].value;
        const totalReturn = ((lastValue - firstValue) / firstValue) * 100;

        // Calculate daily returns
        const dailyReturns = [];
        for (let i = 1; i < this.performanceData.length; i++) {
            const prevValue = this.performanceData[i - 1].value;
            const currentValue = this.performanceData[i].value;
            const dailyReturn = ((currentValue - prevValue) / prevValue) * 100;
            dailyReturns.push(dailyReturn);
        }

        // Calculate volatility (standard deviation of daily returns)
        const avgReturn = dailyReturns.reduce((sum, ret) => sum + ret, 0) / dailyReturns.length;
        const variance = dailyReturns.reduce((sum, ret) => sum + Math.pow(ret - avgReturn, 2), 0) / dailyReturns.length;
        const volatility = Math.sqrt(variance);

        // Calculate max drawdown
        let maxDrawdown = 0;
        let peak = firstValue;
        
        for (const dataPoint of this.performanceData) {
            if (dataPoint.value > peak) {
                peak = dataPoint.value;
            }
            const drawdown = ((peak - dataPoint.value) / peak) * 100;
            if (drawdown > maxDrawdown) {
                maxDrawdown = drawdown;
            }
        }

        return {
            totalReturn,
            volatility,
            maxDrawdown,
            avgDailyReturn: avgReturn,
            bestDay: Math.max(...dailyReturns),
            worstDay: Math.min(...dailyReturns)
        };
    }
}

// Global functions for HTML onclick handlers
function exportReport() {
    analytics.generateReport();
}

// Initialize analytics
const analytics = new Analytics();
