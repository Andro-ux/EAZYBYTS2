// Market data management
class MarketData {
    constructor() {
        this.stocks = [];
        this.filteredStocks = [];
        this.topMovers = { gainers: [], losers: [] };
        this.searchTerm = '';
        this.filters = {
            marketCap: 'all',
            sector: 'all'
        };
    }

    async loadMarketData() {
        try {
            Utils.showLoading();
            
            this.stocks = await api.getMarketData();
            this.filteredStocks = [...this.stocks];
            this.renderMarketTable();
            
        } catch (error) {
            console.error('Error loading market data:', error);
            Utils.showToast('Error loading market data', 'error');
        } finally {
            Utils.hideLoading();
        }
    }

    async loadTopMovers(type = 'gainers') {
        try {
            this.topMovers[type] = await api.getTopMovers(type);
            this.renderTopMovers(type);
            
        } catch (error) {
            console.error('Error loading top movers:', error);
            Utils.showToast('Error loading top movers', 'error');
        }
    }

    renderMarketTable() {
        const tableBody = document.getElementById('marketTableBody');
        
        if (this.filteredStocks.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-state">
                        <div class="empty-market">
                            <i class="fas fa-chart-bar"></i>
                            <h3>No Stocks Found</h3>
                            <p>No stocks match your current filters. Try adjusting your search criteria.</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = this.filteredStocks.map(stock => {
            const changeClass = stock.change >= 0 ? 'positive' : 'negative';
            const isWatched = this.isWatched(stock.symbol);

            return `
                <tr>
                    <td class="market-symbol">${stock.symbol}</td>
                    <td class="market-company">${stock.name}</td>
                    <td class="market-price">${Utils.formatCurrency(stock.price)}</td>
                    <td class="market-change ${changeClass}">
                        ${stock.change >= 0 ? '+' : ''}${Utils.formatCurrency(stock.change)}
                    </td>
                    <td class="market-change ${changeClass}">
                        ${Utils.formatPercentage(stock.changePercent)}
                    </td>
                    <td class="market-volume">${Utils.formatVolume(stock.volume)}</td>
                    <td class="market-cap">${Utils.formatMarketCap(stock.marketCap)}</td>
                    <td>
                        <div class="market-actions">
                            <button class="market-btn buy" onclick="quickBuy('${stock.symbol}')">
                                <i class="fas fa-arrow-up"></i>
                                Buy
                            </button>
                            <button class="market-btn sell" onclick="quickSell('${stock.symbol}')">
                                <i class="fas fa-arrow-down"></i>
                                Sell
                            </button>
                            <button class="market-btn ${isWatched ? 'watched' : 'watch'}" 
                                    onclick="toggleWatchlist('${stock.symbol}')">
                                <i class="fas fa-${isWatched ? 'eye-slash' : 'eye'}"></i>
                                ${isWatched ? 'Unwatch' : 'Watch'}
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    renderTopMovers(type) {
        const moversList = document.getElementById('topMovers');
        const movers = this.topMovers[type];

        if (movers.length === 0) {
            moversList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-line"></i>
                    <p>No ${type} data available</p>
                </div>
            `;
            return;
        }

        moversList.innerHTML = movers.slice(0, 10).map(stock => {
            const changeClass = stock.change >= 0 ? 'positive' : 'negative';
            
            return `
                <div class="mover-item">
                    <div class="mover-info">
                        <div class="mover-symbol">${stock.symbol}</div>
                        <div class="mover-name">${stock.name}</div>
                    </div>
                    <div class="mover-price-info">
                        <div class="mover-price">${Utils.formatCurrency(stock.price)}</div>
                        <div class="mover-change ${changeClass}">
                            ${stock.change >= 0 ? '+' : ''}${Utils.formatCurrency(stock.change)} 
                            (${Utils.formatPercentage(stock.changePercent)})
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    filterStocks(marketCapFilter, sectorFilter) {
        this.filters.marketCap = marketCapFilter;
        this.filters.sector = sectorFilter;

        this.filteredStocks = this.stocks.filter(stock => {
            // Market cap filter
            if (marketCapFilter !== 'all') {
                const marketCap = stock.marketCap;
                switch (marketCapFilter) {
                    case 'large':
                        if (marketCap < 10e9) return false;
                        break;
                    case 'mid':
                        if (marketCap < 2e9 || marketCap >= 10e9) return false;
                        break;
                    case 'small':
                        if (marketCap >= 2e9) return false;
                        break;
                }
            }

            // Sector filter
            if (sectorFilter !== 'all' && stock.sector !== sectorFilter) {
                return false;
            }

            // Search term filter
            if (this.searchTerm) {
                const searchLower = this.searchTerm.toLowerCase();
                return stock.symbol.toLowerCase().includes(searchLower) ||
                       stock.name.toLowerCase().includes(searchLower);
            }

            return true;
        });

        this.renderMarketTable();
    }

    searchStocks(searchTerm) {
        this.searchTerm = searchTerm.toLowerCase();
        this.filteredStocks = this.stocks.filter(stock => {
            const matchesSearch = stock.symbol.toLowerCase().includes(this.searchTerm) ||
                                stock.name.toLowerCase().includes(this.searchTerm);
            
            // Apply other filters
            const matchesMarketCap = this.matchesMarketCapFilter(stock);
            const matchesSector = this.matchesSectorFilter(stock);
            
            return matchesSearch && matchesMarketCap && matchesSector;
        });

        this.renderMarketTable();
    }

    matchesMarketCapFilter(stock) {
        if (this.filters.marketCap === 'all') return true;
        
        const marketCap = stock.marketCap;
        switch (this.filters.marketCap) {
            case 'large':
                return marketCap >= 10e9;
            case 'mid':
                return marketCap >= 2e9 && marketCap < 10e9;
            case 'small':
                return marketCap < 2e9;
            default:
                return true;
        }
    }

    matchesSectorFilter(stock) {
        if (this.filters.sector === 'all') return true;
        return stock.sector === this.filters.sector;
    }

    async refreshMarketData() {
        try {
            Utils.showLoading();
            
            // Clear cache and reload data
            api.clearCache();
            await this.loadMarketData();
            
            // Also refresh top movers
            await this.loadTopMovers('gainers');
            
            Utils.showToast('Market data refreshed', 'success');
            
        } catch (error) {
            Utils.showToast('Error refreshing market data', 'error');
        } finally {
            Utils.hideLoading();
        }
    }

    toggleWatchlist(symbol) {
        const watchlist = Storage.get('watchlist', []);
        const index = watchlist.indexOf(symbol);
        
        if (index > -1) {
            watchlist.splice(index, 1);
            Utils.showToast(`${symbol} removed from watchlist`, 'info');
        } else {
            watchlist.push(symbol);
            Utils.showToast(`${symbol} added to watchlist`, 'success');
        }
        
        Storage.set('watchlist', watchlist);
        this.renderMarketTable();
    }

    isWatched(symbol) {
        const watchlist = Storage.get('watchlist', []);
        return watchlist.includes(symbol);
    }

    getWatchlist() {
        return Storage.get('watchlist', []);
    }

    async getStockDetails(symbol) {
        try {
            return await api.getStockQuote(symbol);
        } catch (error) {
            console.error('Error fetching stock details:', error);
            return null;
        }
    }

    getMarketSummary() {
        if (this.stocks.length === 0) return null;

        const totalValue = this.stocks.reduce((sum, stock) => sum + stock.price, 0);
        const totalChange = this.stocks.reduce((sum, stock) => sum + stock.change, 0);
        const avgChangePercent = this.stocks.reduce((sum, stock) => sum + stock.changePercent, 0) / this.stocks.length;
        
        const gainers = this.stocks.filter(stock => stock.change > 0).length;
        const losers = this.stocks.filter(stock => stock.change < 0).length;
        const unchanged = this.stocks.length - gainers - losers;

        return {
            totalStocks: this.stocks.length,
            totalValue,
            totalChange,
            avgChangePercent,
            gainers,
            losers,
            unchanged
        };
    }

    renderMarketSummary() {
        const summary = this.getMarketSummary();
        if (!summary) return;

        // Update summary cards if they exist
        const summaryCards = document.querySelectorAll('.summary-card');
        if (summaryCards.length >= 4) {
            summaryCards[0].querySelector('.value').textContent = summary.totalStocks;
            summaryCards[1].querySelector('.value').textContent = Utils.formatCurrency(summary.totalValue);
            summaryCards[2].querySelector('.value').textContent = Utils.formatCurrency(summary.totalChange);
            summaryCards[3].querySelector('.value').textContent = Utils.formatPercentage(summary.avgChangePercent);

            // Update colors
            summaryCards[2].querySelector('.value').className = `value ${summary.totalChange >= 0 ? 'positive' : 'negative'}`;
            summaryCards[3].querySelector('.value').className = `value ${summary.avgChangePercent >= 0 ? 'positive' : 'negative'}`;
        }
    }
}

// Global functions for HTML onclick handlers
function quickBuy(symbol) {
    document.getElementById('symbol').value = symbol;
    document.getElementById('quantity').value = 100;
    document.getElementById('orderType').value = 'market';
    document.getElementById('limitPriceGroup').style.display = 'none';
    
    // Switch to dashboard tab
    switchToSection('dashboard');
}

function quickSell(symbol) {
    // Check if user has this position
    const position = portfolio.positions.find(p => p.symbol === symbol);
    if (!position) {
        Utils.showToast(`You don't have any ${symbol} shares to sell`, 'warning');
        return;
    }
    
    document.getElementById('symbol').value = symbol;
    document.getElementById('quantity').value = Math.min(100, position.shares);
    document.getElementById('orderType').value = 'market';
    document.getElementById('limitPriceGroup').style.display = 'none';
    
    // Switch to dashboard tab
    switchToSection('dashboard');
}

function toggleWatchlist(symbol) {
    marketData.toggleWatchlist(symbol);
}

function refreshMarketData() {
    marketData.refreshMarketData();
}

function switchToSection(sectionName) {
    // Remove active class from all sections and nav links
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    
    // Add active class to selected section and nav link
    document.getElementById(sectionName).classList.add('active');
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
}

// Initialize market data
const marketData = new MarketData();

