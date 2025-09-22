// API Service for Stock Trading Simulation
class APIService {
    constructor() {
        this.baseURL = 'https://api.example.com'; // Replace with actual API
        this.apiKey = 'demo-key'; // Replace with actual API key
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5 minutes
    }

    // Generic API call method
    async makeRequest(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const cacheKey = `${endpoint}_${JSON.stringify(options)}`;
        
        // Check cache first
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTimeout) {
                return cached.data;
            }
        }

        try {
            const response = await fetch(url, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`,
                    ...options.headers
                },
                ...options
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            
            // Cache the response
            this.cache.set(cacheKey, {
                data,
                timestamp: Date.now()
            });

            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Stock data methods
    async getStockQuote(symbol) {
        try {
            // For demo purposes, return mock data
            return this.getMockStockQuote(symbol);
        } catch (error) {
            console.error('Error fetching stock quote:', error);
            return this.getMockStockQuote(symbol);
        }
    }

    async getStockQuotes(symbols) {
        try {
            // For demo purposes, return mock data
            return symbols.map(symbol => this.getMockStockQuote(symbol));
        } catch (error) {
            console.error('Error fetching stock quotes:', error);
            return symbols.map(symbol => this.getMockStockQuote(symbol));
        }
    }

    async getMarketData(filters = {}) {
        try {
            // For demo purposes, return mock data
            return this.getMockMarketData(filters);
        } catch (error) {
            console.error('Error fetching market data:', error);
            return this.getMockMarketData(filters);
        }
    }

    async getTopMovers(type = 'gainers') {
        try {
            // For demo purposes, return mock data
            return this.getMockTopMovers(type);
        } catch (error) {
            console.error('Error fetching top movers:', error);
            return this.getMockTopMovers(type);
        }
    }

    // Portfolio methods
    async getPortfolio(userId) {
        try {
            // Get from localStorage for demo
            return Storage.get('portfolio', []);
        } catch (error) {
            console.error('Error fetching portfolio:', error);
            return [];
        }
    }

    async addPosition(position) {
        try {
            const portfolio = Storage.get('portfolio', []);
            const newPosition = {
                id: Utils.generateId(),
                ...position,
                createdAt: new Date().toISOString()
            };
            portfolio.push(newPosition);
            Storage.set('portfolio', portfolio);
            return newPosition;
        } catch (error) {
            console.error('Error adding position:', error);
            throw error;
        }
    }

    async updatePosition(positionId, updates) {
        try {
            const portfolio = Storage.get('portfolio', []);
            const index = portfolio.findIndex(p => p.id === positionId);
            if (index !== -1) {
                portfolio[index] = { ...portfolio[index], ...updates };
                Storage.set('portfolio', portfolio);
                return portfolio[index];
            }
            throw new Error('Position not found');
        } catch (error) {
            console.error('Error updating position:', error);
            throw error;
        }
    }

    async removePosition(positionId) {
        try {
            const portfolio = Storage.get('portfolio', []);
            const filteredPortfolio = portfolio.filter(p => p.id !== positionId);
            Storage.set('portfolio', filteredPortfolio);
            return true;
        } catch (error) {
            console.error('Error removing position:', error);
            throw error;
        }
    }

    // Trading methods
    async executeTrade(tradeData) {
        try {
            const trades = Storage.get('trades', []);
            const newTrade = {
                id: Utils.generateId(),
                ...tradeData,
                executedAt: new Date().toISOString(),
                status: 'executed'
            };
            trades.push(newTrade);
            Storage.set('trades', trades);
            return newTrade;
        } catch (error) {
            console.error('Error executing trade:', error);
            throw error;
        }
    }

    async getTradeHistory(filters = {}) {
        try {
            return Storage.get('trades', []);
        } catch (error) {
            console.error('Error fetching trade history:', error);
            return [];
        }
    }

    // Analytics methods
    async getPortfolioAnalytics(dateRange = '1m') {
        try {
            const portfolio = Storage.get('portfolio', []);
            const trades = Storage.get('trades', []);
            
            return this.calculateAnalytics(portfolio, trades, dateRange);
        } catch (error) {
            console.error('Error fetching analytics:', error);
            return this.getMockAnalytics();
        }
    }

    async getPerformanceData(dateRange = '1m') {
        try {
            return this.getMockPerformanceData(dateRange);
        } catch (error) {
            console.error('Error fetching performance data:', error);
            return this.getMockPerformanceData(dateRange);
        }
    }

    // Mock data methods for demo purposes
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

    calculateAnalytics(portfolio, trades, dateRange) {
        const totalValue = Utils.calculatePortfolioValue(portfolio);
        const totalCost = portfolio.reduce((sum, pos) => sum + (pos.shares * pos.avgPrice), 0);
        const totalPnL = totalValue - totalCost;
        const totalReturnPercent = (totalPnL / totalCost) * 100;

        return {
            totalValue,
            totalCost,
            totalPnL,
            totalReturnPercent,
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

    // Clear cache
    clearCache() {
        this.cache.clear();
    }

    // Set API key
    setApiKey(key) {
        this.apiKey = key;
    }

    // Set base URL
    setBaseURL(url) {
        this.baseURL = url;
    }
}

// Initialize API service
const api = new APIService();

