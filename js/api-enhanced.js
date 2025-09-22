// Enhanced API Service with Backend Integration and Fallback
class APIService {
    constructor() {
        this.backendURL = 'http://localhost:8080/api';
        this.isBackendAvailable = false;
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
        this.currentUserId = 1; // Default demo user ID
        this.checkBackendAvailability();
    }

    async checkBackendAvailability() {
        try {
            const response = await fetch(`${this.backendURL}/stocks`, {
                method: 'GET',
                timeout: 3000
            });
            this.isBackendAvailable = response.ok;
            console.log('Backend available:', this.isBackendAvailable);
        } catch (error) {
            this.isBackendAvailable = false;
            console.log('Backend not available, using mock data');
        }
    }

    // Generic API call method with fallback
    async makeRequest(endpoint, options = {}) {
        if (this.isBackendAvailable) {
            try {
                const url = `${this.backendURL}${endpoint}`;
                const response = await fetch(url, {
                    headers: {
                        'Content-Type': 'application/json',
                        ...options.headers
                    },
                    ...options
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                return await response.json();
            } catch (error) {
                console.error('Backend request failed, using fallback:', error);
                this.isBackendAvailable = false;
                return this.getMockData(endpoint);
            }
        } else {
            return this.getMockData(endpoint);
        }
    }

    // User methods
    async registerUser(userData) {
        if (this.isBackendAvailable) {
            try {
                const response = await fetch(`${this.backendURL}/users/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(userData)
                });
                
                if (response.ok) {
                    const user = await response.json();
                    this.currentUserId = user.id;
                    return user;
                }
            } catch (error) {
                console.error('Registration failed:', error);
            }
        }
        
        // Fallback: create local user
        const user = {
            id: Date.now(),
            username: userData.username,
            email: userData.email,
            firstName: userData.firstName,
            lastName: userData.lastName,
            currentBalance: 10000.0
        };
        Storage.set('currentUser', user);
        this.currentUserId = user.id;
        return user;
    }

    async getCurrentUser() {
        if (this.isBackendAvailable) {
            try {
                return await this.makeRequest(`/users/${this.currentUserId}`);
            } catch (error) {
                console.error('Error fetching user:', error);
            }
        }
        
        // Fallback: get from local storage
        return Storage.get('currentUser', {
            id: 1,
            username: 'demo',
            email: 'demo@stocksim.com',
            firstName: 'Demo',
            lastName: 'User',
            currentBalance: 10000.0
        });
    }

    // Stock data methods
    async getStockQuote(symbol) {
        try {
            if (this.isBackendAvailable) {
                return await this.makeRequest(`/stocks/${symbol}`);
            } else {
                return this.getMockStockQuote(symbol);
            }
        } catch (error) {
            console.error('Error fetching stock quote:', error);
            return this.getMockStockQuote(symbol);
        }
    }

    async getMarketData(filters = {}) {
        try {
            if (this.isBackendAvailable) {
                return await this.makeRequest('/stocks');
            } else {
                return this.getMockMarketData(filters);
            }
        } catch (error) {
            console.error('Error fetching market data:', error);
            return this.getMockMarketData(filters);
        }
    }

    async getTopMovers(type = 'gainers') {
        try {
            if (this.isBackendAvailable) {
                const endpoint = type === 'gainers' ? '/stocks/gainers' : '/stocks/losers';
                return await this.makeRequest(endpoint);
            } else {
                return this.getMockTopMovers(type);
            }
        } catch (error) {
            console.error('Error fetching top movers:', error);
            return this.getMockTopMovers(type);
        }
    }

    async searchStocks(query) {
        try {
            if (this.isBackendAvailable) {
                return await this.makeRequest(`/stocks/search?query=${encodeURIComponent(query)}`);
            } else {
                const stocks = this.getMockMarketData();
                return stocks.filter(stock => 
                    stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
                    stock.companyName.toLowerCase().includes(query.toLowerCase())
                );
            }
        } catch (error) {
            console.error('Error searching stocks:', error);
            return [];
        }
    }

    // Portfolio methods
    async getPortfolio(userId = this.currentUserId) {
        try {
            if (this.isBackendAvailable) {
                return await this.makeRequest(`/trading/portfolio/${userId}`);
            } else {
                return Storage.get('portfolio', []);
            }
        } catch (error) {
            console.error('Error fetching portfolio:', error);
            return Storage.get('portfolio', []);
        }
    }

    async addPosition(userId, position) {
        try {
            if (this.isBackendAvailable) {
                const response = await fetch(`${this.backendURL}/trading/portfolio/add`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams({
                        userId: userId,
                        symbol: position.symbol,
                        shares: position.shares,
                        price: position.price
                    })
                });
                
                if (response.ok) {
                    return await response.json();
                }
            }
        } catch (error) {
            console.error('Error adding position:', error);
        }
        
        // Fallback: add to local storage
        const portfolio = Storage.get('portfolio', []);
        const newPosition = {
            id: Utils.generateId(),
            ...position,
            createdAt: new Date().toISOString()
        };
        portfolio.push(newPosition);
        Storage.set('portfolio', portfolio);
        return newPosition;
    }

    async removePosition(userId, positionId) {
        try {
            if (this.isBackendAvailable) {
                const response = await fetch(`${this.backendURL}/trading/portfolio/${userId}/${positionId}`, {
                    method: 'DELETE'
                });
                return response.ok;
            }
        } catch (error) {
            console.error('Error removing position:', error);
        }
        
        // Fallback: remove from local storage
        const portfolio = Storage.get('portfolio', []);
        const filteredPortfolio = portfolio.filter(p => p.id !== positionId);
        Storage.set('portfolio', filteredPortfolio);
        return true;
    }

    // Trading methods
    async executeTrade(userId, tradeData) {
        try {
            if (this.isBackendAvailable) {
                const response = await fetch(`${this.backendURL}/trading/execute?userId=${userId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(tradeData)
                });
                
                if (response.ok) {
                    return await response.json();
                }
            }
        } catch (error) {
            console.error('Error executing trade:', error);
        }
        
        // Fallback: execute trade locally
        const trades = Storage.get('trades', []);
        const newTrade = {
            id: Utils.generateId(),
            ...tradeData,
            executedAt: new Date().toISOString(),
            status: 'executed'
        };
        trades.push(newTrade);
        Storage.set('trades', trades);
        
        // Update portfolio locally
        this.updatePortfolioLocally(tradeData);
        
        return newTrade;
    }

    async getTradeHistory(userId = this.currentUserId) {
        try {
            if (this.isBackendAvailable) {
                return await this.makeRequest(`/trading/transactions/${userId}`);
            } else {
                return Storage.get('trades', []);
            }
        } catch (error) {
            console.error('Error fetching trade history:', error);
            return Storage.get('trades', []);
        }
    }

    // Analytics methods
    async getPortfolioAnalytics(userId = this.currentUserId, dateRange = '1m') {
        try {
            if (this.isBackendAvailable) {
                const [totalValue, totalPnL] = await Promise.all([
                    this.makeRequest(`/trading/portfolio/value/${userId}`),
                    this.makeRequest(`/trading/portfolio/pnl/${userId}`)
                ]);
                
                return {
                    totalValue: totalValue || 0,
                    totalPnL: totalPnL || 0,
                    totalReturnPercent: totalValue > 0 ? (totalPnL / totalValue) * 100 : 0,
                    sharpeRatio: 1.25,
                    maxDrawdown: -8.5,
                    volatility: 12.3,
                    beta: 0.95
                };
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        }
        
        // Fallback: calculate from local data
        return this.calculateLocalAnalytics();
    }

    // Helper methods
    updatePortfolioLocally(tradeData) {
        const portfolio = Storage.get('portfolio', []);
        const existingPosition = portfolio.find(p => p.symbol === tradeData.symbol);
        
        if (tradeData.transactionType === 'BUY') {
            if (existingPosition) {
                const totalShares = existingPosition.shares + tradeData.quantity;
                const totalCost = (existingPosition.shares * existingPosition.avgPrice) + (tradeData.quantity * tradeData.price);
                existingPosition.shares = totalShares;
                existingPosition.avgPrice = totalCost / totalShares;
            } else {
                portfolio.push({
                    id: Utils.generateId(),
                    symbol: tradeData.symbol,
                    shares: tradeData.quantity,
                    avgPrice: tradeData.price,
                    currentPrice: tradeData.price,
                    companyName: this.getCompanyName(tradeData.symbol)
                });
            }
        } else if (tradeData.transactionType === 'SELL') {
            if (existingPosition) {
                existingPosition.shares -= tradeData.quantity;
                if (existingPosition.shares <= 0) {
                    const index = portfolio.indexOf(existingPosition);
                    portfolio.splice(index, 1);
                }
            }
        }
        
        Storage.set('portfolio', portfolio);
    }

    calculateLocalAnalytics() {
        const portfolio = Storage.get('portfolio', []);
        const trades = Storage.get('trades', []);
        
        const totalInvestment = portfolio.reduce((sum, pos) => sum + (pos.shares * pos.avgPrice), 0);
        const currentValue = portfolio.reduce((sum, pos) => sum + (pos.shares * pos.currentPrice), 0);
        const totalPnL = currentValue - totalInvestment;
        
        return {
            totalValue: currentValue,
            totalPnL: totalPnL,
            totalReturnPercent: totalInvestment > 0 ? (totalPnL / totalInvestment) * 100 : 0,
            sharpeRatio: 1.25,
            maxDrawdown: -8.5,
            volatility: 12.3,
            beta: 0.95
        };
    }

    // Mock data methods (fallback)
    getMockData(endpoint) {
        if (endpoint.includes('/stocks')) {
            return this.getMockMarketData();
        } else if (endpoint.includes('/portfolio')) {
            return [];
        } else if (endpoint.includes('/transactions')) {
            return [];
        }
        return null;
    }

    getMockStockQuote(symbol) {
        const basePrice = 100 + Math.random() * 200;
        const change = (Math.random() - 0.5) * 10;
        const changePercent = (change / basePrice) * 100;
        
        return {
            symbol: symbol.toUpperCase(),
            name: this.getCompanyName(symbol),
            price: basePrice,
            change: change,
            changePercent: changePercent,
            volume: Math.floor(Math.random() * 10000000),
            marketCap: Math.floor(Math.random() * 1000000000000),
            high52: basePrice * 1.3,
            low52: basePrice * 0.7,
            pe: 15 + Math.random() * 20,
            sector: this.getRandomSector(),
            lastUpdated: new Date().toISOString()
        };
    }

    getMockMarketData(filters = {}) {
        const symbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX', 'AMD', 'INTC'];
        return symbols.map(symbol => this.getMockStockQuote(symbol));
    }

    getMockTopMovers(type) {
        const symbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX', 'AMD', 'INTC'];
        return symbols.map(symbol => {
            const quote = this.getMockStockQuote(symbol);
            if (type === 'gainers') {
                quote.change = Math.abs(quote.change);
                quote.changePercent = Math.abs(quote.changePercent);
            } else {
                quote.change = -Math.abs(quote.change);
                quote.changePercent = -Math.abs(quote.changePercent);
            }
            return quote;
        }).sort((a, b) => {
            if (type === 'gainers') {
                return b.changePercent - a.changePercent;
            } else {
                return a.changePercent - b.changePercent;
            }
        });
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

    getRandomSector() {
        const sectors = ['Technology', 'Healthcare', 'Finance', 'Energy', 'Consumer', 'Industrial'];
        return sectors[Math.floor(Math.random() * sectors.length)];
    }

    // Clear cache
    clearCache() {
        this.cache.clear();
    }

    // Set user ID
    setCurrentUserId(userId) {
        this.currentUserId = userId;
    }
}

// Initialize API service
const api = new APIService();

