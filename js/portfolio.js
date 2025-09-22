// Portfolio management
class Portfolio {
    constructor() {
        this.positions = [];
        this.analytics = {};
    }

    async loadPortfolio() {
        try {
            Utils.showLoading();
            
            this.positions = Storage.get('portfolio', []);
            await this.updatePositionPrices();
            this.renderPortfolio();
            this.updateOverview();
            
        } catch (error) {
            console.error('Error loading portfolio:', error);
            Utils.showToast('Error loading portfolio', 'error');
        } finally {
            Utils.hideLoading();
        }
    }

    async updatePositionPrices() {
        // Update current prices for all positions
        for (const position of this.positions) {
            try {
                const quote = await api.getStockQuote(position.symbol);
                position.currentPrice = quote.price;
                position.companyName = quote.name;
            } catch (error) {
                console.error(`Error updating price for ${position.symbol}:`, error);
            }
        }
    }

    renderPortfolio() {
        const tableBody = document.getElementById('portfolioTableBody');
        
        if (this.positions.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-state">
                        <div class="empty-portfolio">
                            <i class="fas fa-briefcase"></i>
                            <h3>No Positions</h3>
                            <p>You don't have any positions yet. Start trading to build your portfolio!</p>
                            <button class="btn btn-primary" onclick="showAddPositionModal()">
                                <i class="fas fa-plus"></i>
                                Add Position
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = this.positions.map(position => {
            const marketValue = position.shares * position.currentPrice;
            const costBasis = position.shares * position.avgPrice;
            const pnl = marketValue - costBasis;
            const pnlPercent = (pnl / costBasis) * 100;

            return `
                <tr>
                    <td class="symbol-cell">${position.symbol}</td>
                    <td class="company-cell">${position.companyName}</td>
                    <td class="shares-cell">${position.shares.toLocaleString()}</td>
                    <td class="price-cell">${Utils.formatCurrency(position.avgPrice)}</td>
                    <td class="price-cell">${Utils.formatCurrency(position.currentPrice)}</td>
                    <td class="value-cell">${Utils.formatCurrency(marketValue)}</td>
                    <td class="pnl-cell ${pnl >= 0 ? 'positive' : 'negative'}">
                        ${Utils.formatCurrency(pnl)}
                    </td>
                    <td class="pnl-cell ${pnl >= 0 ? 'positive' : 'negative'}">
                        ${Utils.formatPercentage(pnlPercent)}
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button class="action-btn edit" onclick="editPosition('${position.id}')">
                                <i class="fas fa-edit"></i>
                                Edit
                            </button>
                            <button class="action-btn sell" onclick="sellPosition('${position.id}')">
                                <i class="fas fa-arrow-down"></i>
                                Sell
                            </button>
                            <button class="action-btn view" onclick="viewPosition('${position.id}')">
                                <i class="fas fa-eye"></i>
                                View
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    updateOverview() {
        const totalInvestment = this.positions.reduce((sum, pos) => sum + (pos.shares * pos.avgPrice), 0);
        const currentValue = this.positions.reduce((sum, pos) => sum + (pos.shares * pos.currentPrice), 0);
        const totalReturn = currentValue - totalInvestment;
        const returnPercent = totalInvestment > 0 ? (totalReturn / totalInvestment) * 100 : 0;

        // Update overview cards
        const overviewCards = document.querySelectorAll('.overview-card');
        if (overviewCards.length >= 4) {
            overviewCards[0].querySelector('.value').textContent = Utils.formatCurrency(totalInvestment);
            overviewCards[1].querySelector('.value').textContent = Utils.formatCurrency(currentValue);
            overviewCards[2].querySelector('.value').textContent = Utils.formatCurrency(totalReturn);
            overviewCards[3].querySelector('.value').textContent = Utils.formatPercentage(returnPercent);

            // Update colors
            overviewCards[2].querySelector('.value').className = `value ${totalReturn >= 0 ? 'positive' : 'negative'}`;
            overviewCards[3].querySelector('.value').className = `value ${returnPercent >= 0 ? 'positive' : 'negative'}`;
        }
    }

    async addPosition(symbol, quantity, price, date) {
        try {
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
            Storage.set('portfolio', this.positions);
            
            this.renderPortfolio();
            this.updateOverview();
            
            Utils.showToast(`Position added: ${quantity} ${symbol}`, 'success');
            return position;

        } catch (error) {
            Utils.showToast('Error adding position', 'error');
            throw error;
        }
    }

    async removePosition(positionId) {
        try {
            const position = this.positions.find(p => p.id === positionId);
            if (!position) {
                throw new Error('Position not found');
            }

            this.positions = this.positions.filter(p => p.id !== positionId);
            Storage.set('portfolio', this.positions);
            
            this.renderPortfolio();
            this.updateOverview();
            
            Utils.showToast(`Position removed: ${position.symbol}`, 'success');

        } catch (error) {
            Utils.showToast('Error removing position', 'error');
            throw error;
        }
    }

    async updatePosition(positionId, updates) {
        try {
            const index = this.positions.findIndex(p => p.id === positionId);
            if (index === -1) {
                throw new Error('Position not found');
            }

            this.positions[index] = { ...this.positions[index], ...updates };
            Storage.set('portfolio', this.positions);
            
            this.renderPortfolio();
            this.updateOverview();

        } catch (error) {
            Utils.showToast('Error updating position', 'error');
            throw error;
        }
    }

    getPosition(positionId) {
        return this.positions.find(p => p.id === positionId);
    }

    getPortfolioStats() {
        const totalInvestment = this.positions.reduce((sum, pos) => sum + (pos.shares * pos.avgPrice), 0);
        const currentValue = this.positions.reduce((sum, pos) => sum + (pos.shares * pos.currentPrice), 0);
        const totalReturn = currentValue - totalInvestment;
        const returnPercent = totalInvestment > 0 ? (totalReturn / totalInvestment) * 100 : 0;

        return {
            totalPositions: this.positions.length,
            totalInvestment,
            currentValue,
            totalReturn,
            returnPercent,
            largestPosition: this.getLargestPosition(),
            bestPerformer: this.getBestPerformer(),
            worstPerformer: this.getWorstPerformer()
        };
    }

    getLargestPosition() {
        if (this.positions.length === 0) return null;
        
        return this.positions.reduce((largest, current) => {
            const currentValue = current.shares * current.currentPrice;
            const largestValue = largest.shares * largest.currentPrice;
            return currentValue > largestValue ? current : largest;
        });
    }

    getBestPerformer() {
        if (this.positions.length === 0) return null;
        
        return this.positions.reduce((best, current) => {
            const currentReturn = ((current.currentPrice - current.avgPrice) / current.avgPrice) * 100;
            const bestReturn = ((best.currentPrice - best.avgPrice) / best.avgPrice) * 100;
            return currentReturn > bestReturn ? current : best;
        });
    }

    getWorstPerformer() {
        if (this.positions.length === 0) return null;
        
        return this.positions.reduce((worst, current) => {
            const currentReturn = ((current.currentPrice - current.avgPrice) / current.avgPrice) * 100;
            const worstReturn = ((worst.currentPrice - worst.avgPrice) / worst.avgPrice) * 100;
            return currentReturn < worstReturn ? current : worst;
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

    exportPortfolio() {
        const data = this.positions.map(pos => ({
            Symbol: pos.symbol,
            Company: pos.companyName,
            Shares: pos.shares,
            'Avg Price': pos.avgPrice,
            'Current Price': pos.currentPrice,
            'Market Value': pos.shares * pos.currentPrice,
            'Cost Basis': pos.shares * pos.avgPrice,
            'P&L': (pos.shares * pos.currentPrice) - (pos.shares * pos.avgPrice),
            'P&L %': (((pos.shares * pos.currentPrice) - (pos.shares * pos.avgPrice)) / (pos.shares * pos.avgPrice)) * 100,
            'Purchase Date': pos.purchaseDate || pos.createdAt
        }));

        Utils.downloadCSV(data, `portfolio_${new Date().toISOString().split('T')[0]}.csv`);
        Utils.showToast('Portfolio exported successfully', 'success');
    }
}

// Global functions for HTML onclick handlers
function editPosition(positionId) {
    const position = portfolio.getPosition(positionId);
    if (!position) return;

    // Show edit modal (simplified for demo)
    const newShares = prompt('Enter new number of shares:', position.shares);
    if (newShares && !isNaN(newShares) && newShares > 0) {
        portfolio.updatePosition(positionId, { shares: parseInt(newShares) });
    }
}

function sellPosition(positionId) {
    const position = portfolio.getPosition(positionId);
    if (!position) return;

    const quantity = prompt(`Enter quantity to sell (max: ${position.shares}):`, position.shares);
    if (quantity && !isNaN(quantity) && quantity > 0 && quantity <= position.shares) {
        tradingEngine.executeTrade(position.symbol, parseInt(quantity), 'market', 'sell');
    }
}

function viewPosition(positionId) {
    const position = portfolio.getPosition(positionId);
    if (!position) return;

    const marketValue = position.shares * position.currentPrice;
    const costBasis = position.shares * position.avgPrice;
    const pnl = marketValue - costBasis;
    const pnlPercent = (pnl / costBasis) * 100;

    alert(`
Position Details:
Symbol: ${position.symbol}
Company: ${position.companyName}
Shares: ${position.shares.toLocaleString()}
Average Price: ${Utils.formatCurrency(position.avgPrice)}
Current Price: ${Utils.formatCurrency(position.currentPrice)}
Market Value: ${Utils.formatCurrency(marketValue)}
Cost Basis: ${Utils.formatCurrency(costBasis)}
P&L: ${Utils.formatCurrency(pnl)} (${Utils.formatPercentage(pnlPercent)})
    `);
}

// Initialize portfolio
const portfolio = new Portfolio();

