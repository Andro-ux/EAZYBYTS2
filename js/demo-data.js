// Demo Data Initialization
class DemoDataInitializer {
    static initializeDemoData() {
        // Initialize demo user
        const demoUser = {
            id: 1,
            username: 'demo',
            email: 'demo@stocksim.com',
            firstName: 'Demo',
            lastName: 'User',
            currentBalance: 10000.0
        };
        Storage.set('currentUser', demoUser);

        // Initialize demo portfolio
        const demoPortfolio = [
            {
                id: '1',
                symbol: 'AAPL',
                companyName: 'Apple Inc.',
                shares: 50,
                avgPrice: 150.00,
                currentPrice: 155.50,
                marketValue: 7775.00,
                costBasis: 7500.00,
                pnl: 275.00,
                pnlPercentage: 3.67,
                purchaseDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
                createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: '2',
                symbol: 'GOOGL',
                companyName: 'Alphabet Inc.',
                shares: 10,
                avgPrice: 2800.00,
                currentPrice: 2850.00,
                marketValue: 28500.00,
                costBasis: 28000.00,
                pnl: 500.00,
                pnlPercentage: 1.79,
                purchaseDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
                createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: '3',
                symbol: 'TSLA',
                companyName: 'Tesla Inc.',
                shares: 25,
                avgPrice: 800.00,
                currentPrice: 820.00,
                marketValue: 20500.00,
                costBasis: 20000.00,
                pnl: 500.00,
                pnlPercentage: 2.50,
                purchaseDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
        Storage.set('portfolio', demoPortfolio);

        // Initialize demo trades
        const demoTrades = [
            {
                id: '1',
                symbol: 'AAPL',
                companyName: 'Apple Inc.',
                quantity: 50,
                price: 150.00,
                totalValue: 7500.00,
                transactionType: 'BUY',
                orderType: 'MARKET',
                status: 'EXECUTED',
                executedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
                createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: '2',
                symbol: 'GOOGL',
                companyName: 'Alphabet Inc.',
                quantity: 10,
                price: 2800.00,
                totalValue: 28000.00,
                transactionType: 'BUY',
                orderType: 'MARKET',
                status: 'EXECUTED',
                executedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
                createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: '3',
                symbol: 'TSLA',
                companyName: 'Tesla Inc.',
                quantity: 25,
                price: 800.00,
                totalValue: 20000.00,
                transactionType: 'BUY',
                orderType: 'MARKET',
                status: 'EXECUTED',
                executedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];
        Storage.set('trades', demoTrades);

        // Initialize watchlist
        const demoWatchlist = ['MSFT', 'AMZN', 'NVDA'];
        Storage.set('watchlist', demoWatchlist);

        // Initialize user balance
        Storage.set('userBalance', 10000.0);

        console.log('Demo data initialized successfully!');
    }

    static checkAndInitialize() {
        // Only initialize if no data exists
        const existingPortfolio = Storage.get('portfolio', []);
        if (existingPortfolio.length === 0) {
            this.initializeDemoData();
        }
    }
}

// Initialize demo data when the page loads
document.addEventListener('DOMContentLoaded', () => {
    DemoDataInitializer.checkAndInitialize();
});

