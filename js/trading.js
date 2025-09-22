// Trading functionality
class TradingEngine {
    constructor() {
        this.userBalance = 10000; // Starting balance
        this.positions = [];
        this.trades = [];
        this.watchlist = [];
        this.currentUserId = 1; // Default demo user ID
        this.initializeData();
    }

    initializeData() {
        // Load data from localStorage
        this.userBalance = Storage.get('userBalance', 10000);
        this.positions = Storage.get('portfolio', []);
        this.trades = Storage.get('trades', []);
        this.watchlist = Storage.get('watchlist', []);
    }

    saveData() {
        Storage.set('userBalance', this.userBalance);
        Storage.set('portfolio', this.positions);
        Storage.set('trades', this.trades);
        Storage.set('watchlist', this.watchlist);
    }

    async executeTrade(symbol, quantity, orderType, side, limitPrice = null) {
        try {
            Utils.showLoading();
            
            // Validate inputs
            if (!symbol || !quantity || quantity <= 0) {
                throw new Error('Invalid trade parameters');
            }

            // Get current stock price
            const stockQuote = await api.getStockQuote(symbol);
            const currentPrice = stockQuote.price;

            // Calculate trade price
            let tradePrice = currentPrice;
            if (orderType === 'limit' && limitPrice) {
                tradePrice = limitPrice;
            }

            // Calculate total cost/value
            const totalValue = quantity * tradePrice;

            // Check if user has enough balance for buy orders
            if (side === 'buy' && totalValue > this.userBalance) {
                throw new Error('Insufficient balance');
            }

            // Check if user has enough shares for sell orders
            if (side === 'sell') {
                const position = this.positions.find(p => p.symbol === symbol);
                if (!position || position.shares < quantity) {
                    throw new Error('Insufficient shares');
                }
            }

            // Execute the trade using API
            const tradeData = {
                symbol: symbol.toUpperCase(),
                quantity: quantity,
                price: tradePrice,
                transactionType: side.toUpperCase(),
                orderType: orderType.toUpperCase()
            };

            const trade = await api.executeTrade(this.currentUserId, tradeData);

            // Update local state
            if (side === 'buy') {
                this.userBalance -= totalValue;
                this.updatePosition(symbol, quantity, tradePrice, 'buy');
            } else {
                this.userBalance += totalValue;
                this.updatePosition(symbol, quantity, tradePrice, 'sell');
            }

            // Add trade to local history
            this.trades.push(trade);
            this.saveData();

            // Show success message
            Utils.showToast(
                `${side.toUpperCase()} order executed: ${quantity} ${symbol} @ $${tradePrice.toFixed(2)}`,
                'success'
            );

            // Update UI
            this.updateDashboard();
            this.updatePortfolio();

            return trade;

        } catch (error) {
            Utils.showToast(error.message, 'error');
            throw error;
        } finally {
            Utils.hideLoading();
        }
    }

    updatePosition(symbol, quantity, price, side) {
        const existingPosition = this.positions.find(p => p.symbol === symbol);

        if (side === 'buy') {
            if (existingPosition) {
                // Update existing position
                const totalShares = existingPosition.shares + quantity;
                const totalCost = (existingPosition.shares * existingPosition.avgPrice) + (quantity * price);
                existingPosition.shares = totalShares;
                existingPosition.avgPrice = totalCost / totalShares;
            } else {
                // Create new position
                this.positions.push({
                    id: Utils.generateId(),
                    symbol: symbol,
                    shares: quantity,
                    avgPrice: price,
                    currentPrice: price,
                    companyName: this.getCompanyName(symbol)
                });
            }
        } else {
            // Sell position
            if (existingPosition) {
                existingPosition.shares -= quantity;
                if (existingPosition.shares <= 0) {
                    // Remove position if no shares left
                    this.positions = this.positions.filter(p => p.symbol !== symbol);
                }
            }
        }
    }

    async addPosition(symbol, quantity, price, date) {
        try {
            Utils.showLoading();

            const position = {
                id: Utils.generateId(),
                symbol: symbol.toUpperCase(),
                shares: quantity,
                avgPrice: price,
                currentPrice: price,
                companyName: this.getCompanyName(symbol),
                purchaseDate: date,
                createdAt: new Date().toISOString()
            };

            this.positions.push(position);
            this.saveData();

            Utils.showToast(`Position added: ${quantity} ${symbol} @ $${price.toFixed(2)}`, 'success');

            this.updatePortfolio();
            return position;

        } catch (error) {
            Utils.showToast(error.message, 'error');
            throw error;
        } finally {
            Utils.hideLoading();
        }
    }

    async updatePositionPrice(symbol, newPrice) {
        const position = this.positions.find(p => p.symbol === symbol);
        if (position) {
            position.currentPrice = newPrice;
            this.saveData();
            this.updatePortfolio();
        }
    }

    async removePosition(positionId) {
        try {
            Utils.showLoading();

            const position = this.positions.find(p => p.id === positionId);
            if (!position) {
                throw new Error('Position not found');
            }

            // Calculate current value
            const currentValue = position.shares * position.currentPrice;
            this.userBalance += currentValue;

            // Remove position
            this.positions = this.positions.filter(p => p.id !== positionId);
            this.saveData();

            Utils.showToast(`Position removed: ${position.symbol}`, 'success');

            this.updateDashboard();
            this.updatePortfolio();

        } catch (error) {
            Utils.showToast(error.message, 'error');
            throw error;
        } finally {
            Utils.hideLoading();
        }
    }

    getPortfolioValue() {
        return this.positions.reduce((total, position) => {
            return total + (position.shares * position.currentPrice);
        }, 0);
    }

    getTotalPnL() {
        return this.positions.reduce((total, position) => {
            const costBasis = position.shares * position.avgPrice;
            const currentValue = position.shares * position.currentPrice;
            return total + (currentValue - costBasis);
        }, 0);
    }

    getTodayPnL() {
        // Simplified calculation - in real app, would compare with yesterday's close
        return this.getTotalPnL() * 0.1; // Mock 10% of total P&L as today's
    }

    updateDashboard() {
        // Update portfolio summary
        const totalValue = this.getPortfolioValue();
        const totalPnL = this.getTotalPnL();
        const todayPnL = this.getTodayPnL();

        const totalValueElement = document.getElementById('totalValue');
        const totalPnLElement = document.getElementById('totalPnL');
        const todayPnLElement = document.getElementById('todayPnL');
        const userBalanceElement = document.querySelector('.user-balance');

        if (totalValueElement) totalValueElement.textContent = Utils.formatCurrency(totalValue + this.userBalance);
        if (totalPnLElement) totalPnLElement.textContent = Utils.formatCurrency(totalPnL);
        if (todayPnLElement) todayPnLElement.textContent = Utils.formatCurrency(todayPnL);
        if (userBalanceElement) userBalanceElement.textContent = Utils.formatCurrency(this.userBalance);

        // Update P&L colors
        if (totalPnLElement) {
            totalPnLElement.className = `stat-value ${totalPnL >= 0 ? 'positive' : 'negative'}`;
        }
        if (todayPnLElement) {
            todayPnLElement.className = `stat-value ${todayPnL >= 0 ? 'positive' : 'negative'}`;
        }
    }

    updatePortfolio() {
        // This will be called by the Portfolio class
        if (typeof Portfolio !== 'undefined') {
            Portfolio.loadPortfolio();
        }
    }

    getCompanyName(symbol) {
        const names = {
            'AAPL': 'Apple Inc.',
            'GOOGL': 'Alphabet Inc.',
            'MSFT': 'Microsoft Corporation',
            'AMZN': 'Amazon.com Inc.',
            'TSLA': 'Tesla Inc.',
            'META': 'Meta Platforms Inc.',
            'NVDA': 'NVIDIA Corporation',
            'NFLX': 'Netflix Inc.',
            'AMD': 'Advanced Micro Devices',
            'INTC': 'Intel Corporation'
        };
        return names[symbol] || `${symbol} Corporation`;
    }

    async refreshPortfolio() {
        try {
            Utils.showLoading();

            // Update prices for all positions
            for (const position of this.positions) {
                const quote = await api.getStockQuote(position.symbol);
                position.currentPrice = quote.price;
            }

            this.saveData();
            this.updateDashboard();
            this.updatePortfolio();

            Utils.showToast('Portfolio refreshed', 'success');

        } catch (error) {
            Utils.showToast('Error refreshing portfolio', 'error');
        } finally {
            Utils.hideLoading();
        }
    }

    getRecentTrades(limit = 10) {
        return this.trades
            .sort((a, b) => new Date(b.executedAt) - new Date(a.executedAt))
            .slice(0, limit);
    }

    getTradeStats() {
        const totalTrades = this.trades.length;
        const buyTrades = this.trades.filter(t => t.side === 'buy').length;
        const sellTrades = this.trades.filter(t => t.side === 'sell').length;
        const totalVolume = this.trades.reduce((sum, t) => sum + t.totalValue, 0);

        return {
            totalTrades,
            buyTrades,
            sellTrades,
            totalVolume,
            avgTradeSize: totalVolume / totalTrades || 0
        };
    }
}

// Global functions for HTML onclick handlers
function executeTrade(side) {
    const symbol = document.getElementById('symbol').value.toUpperCase();
    const quantity = parseInt(document.getElementById('quantity').value);
    const orderType = document.getElementById('orderType').value;
    const limitPrice = parseFloat(document.getElementById('limitPrice').value);

    if (!symbol || !quantity) {
        Utils.showToast('Please fill in all required fields', 'error');
        return;
    }

    if (orderType === 'limit' && !limitPrice) {
        Utils.showToast('Please enter limit price', 'error');
        return;
    }

    tradingEngine.executeTrade(symbol, quantity, orderType, side, limitPrice);
}

function refreshPortfolio() {
    tradingEngine.refreshPortfolio();
}

function showAddPositionModal() {
    document.getElementById('addPositionModal').style.display = 'block';
    document.getElementById('modalDate').value = new Date().toISOString().split('T')[0];
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function addPosition() {
    const symbol = document.getElementById('modalSymbol').value.toUpperCase();
    const quantity = parseInt(document.getElementById('modalQuantity').value);
    const price = parseFloat(document.getElementById('modalPrice').value);
    const date = document.getElementById('modalDate').value;

    if (!symbol || !quantity || !price || !date) {
        Utils.showToast('Please fill in all fields', 'error');
        return;
    }

    tradingEngine.addPosition(symbol, quantity, price, date);
    closeModal('addPositionModal');
    
    // Clear form
    document.getElementById('addPositionForm').reset();
}

// Initialize trading engine
const tradingEngine = new TradingEngine();
