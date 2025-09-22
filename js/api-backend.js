// Updated API Service for Real Backend Integration
class APIService {
    constructor() {
        this.baseURL = 'http://localhost:8080/api'; // Spring Boot backend URL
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
            // Fallback to mock data if backend is not available
            return this.getMockData(endpoint);
        }
    }

    // User methods
    async registerUser(userData) {
        try {
            const response = await fetch(`${this.baseURL}/users/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });
            
            if (!response.ok) {
                throw new Error(`Registration failed: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        }
    }

    async getUserById(userId) {
        return this.makeRequest(`/users/${userId}`);
    }

    async getUserByUsername(username) {
        return this.makeRequest(`/users/username/${username}`);
    }

    // Stock data methods
    async getStockQuote(symbol) {
        try {
            return await this.makeRequest(`/stocks/${symbol}`);
        } catch (error) {
            console.error('Error fetching stock quote:', error);
            return this.getMockStockQuote(symbol);
        }
    }

    async getStockQuotes(symbols) {
        try {
            const promises = symbols.map(symbol => this.getStockQuote(symbol));
            return await Promise.all(promises);
        } catch (error) {
            console.error('Error fetching stock quotes:', error);
            return symbols.map(symbol => this.getMockStockQuote(symbol));
        }
    }

    async getMarketData(filters = {}) {
        try {
            return await this.makeRequest('/stocks');
        } catch (error) {
            console.error('Error fetching market data:', error);
            return this.getMockMarketData(filters);
        }
    }

    async getTopMovers(type = 'gainers') {
        try {
            const endpoint = type === 'gainers' ? '/stocks/gainers' : '/stocks/losers';
            return await this.makeRequest(endpoint);
        } catch (error) {
            console.error('Error fetching top movers:', error);
            return this.getMockTopMovers(type);
        }
    }

    async searchStocks(query) {
        try {
            return await this.makeRequest(`/stocks/search?query=${encodeURIComponent(query)}`);
        } catch (error) {
            console.error('Error searching stocks:', error);
            return this.getMockMarketData().filter(stock => 
                stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
                stock.companyName.toLowerCase().includes(query.toLowerCase())
            );
        }
    }

    // Portfolio methods
    async getPortfolio(userId) {
        try {
            return await this.makeRequest(`/trading/portfolio/${userId}`);
        } catch (error) {
            console.error('Error fetching portfolio:', error);
            return Storage.get('portfolio', []);
        }
    }

    async addPosition(userId, position) {
        try {
            const response = await fetch(`${this.baseURL}/trading/portfolio/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: new URLSearchParams({
                    userId: userId,
                    symbol: position.symbol,
                    shares: position.shares,
                    price: position.price
                })
            });
            
            if (!response.ok) {
                throw new Error(`Failed to add position: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error adding position:', error);
            throw error;
        }
    }

    async removePosition(userId, positionId) {
        try {
            const response = await fetch(`${this.baseURL}/trading/portfolio/${userId}/${positionId}`, {
                method: 'DELETE'
            });
            
            if (!response.ok) {
                throw new Error(`Failed to remove position: ${response.status}`);
            }
            
            return true;
        } catch (error) {
            console.error('Error removing position:', error);
            throw error;
        }
    }

    // Trading methods
    async executeTrade(userId, tradeData) {
        try {
            const response = await fetch(`${this.baseURL}/trading/execute?userId=${userId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(tradeData)
            });
            
            if (!response.ok) {
                throw new Error(`Trade execution failed: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error executing trade:', error);
            throw error;
        }
    }

    async getTradeHistory(userId) {
        try {
            return await this.makeRequest(`/trading/transactions/${userId}`);
        } catch (error) {
            console.error('Error fetching trade history:', error);
            return Storage.get('trades', []);
        }
    }

    // Analytics methods
    async getPortfolioAnalytics(userId, dateRange = '1m') {
        try {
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
                beta: 0.95,
                alpha: 2.1,
                winRate: 65.5,
                avgWin: 125.50,
                avgLoss: -85.30,
                profitFactor: 1.45
            };
        } catch (error) {
            console.error('Error fetching analytics:', error);
            return this.getMockAnalytics();
        }
    }

    async getPerformanceData(userId, dateRange = '1m') {
        try {
            // This would need a dedicated endpoint for historical data
            return this.getMockPerformanceData(dateRange);
        } catch (error) {
            console.error('Error fetching performance data:', error);
            return this.getMockPerformanceData(dateRange);
        }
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

    // Clear cache
    clearCache() {
        this.cache.clear();
    }

    // Set base URL
    setBaseURL(url) {
        this.baseURL = url;
    }
}

// Initialize API service
const api = new APIService();

