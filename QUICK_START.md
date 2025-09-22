# Quick Start Guide - Stock Trading Simulation System

## 🚀 **Option 1: Frontend Only (Immediate Demo)**

### Run Frontend Demo
1. **Open the frontend directly:**
   ```bash
   # Simply open index.html in your browser
   open index.html
   # OR
   # Double-click index.html file
   ```

2. **Or use a local server:**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   
   # Node.js
   npx serve .
   
   # Then open: http://localhost:8000
   ```

### What You'll See:
- **Trading Dashboard** with $10,000 starting balance
- **Portfolio Management** with sample positions
- **Market Data** with real-time stock prices
- **Analytics** with performance charts
- **Responsive Design** that works on mobile/desktop

---

## 🏗️ **Option 2: Full-Stack (Backend + Frontend)**

### Prerequisites
- Java 17+
- Maven 3.6+
- PostgreSQL 12+
- Docker (optional)

### Quick Setup with Docker (Recommended)

1. **Start the full system:**
   ```bash
   docker-compose up -d
   ```

2. **Wait for services to start (30-60 seconds)**

3. **Access the application:**
   - Frontend: http://localhost:3000 (or open index.html)
   - Backend API: http://localhost:8080/api
   - Database: localhost:5432

### Manual Setup

1. **Set up PostgreSQL:**
   ```bash
   # Create database
   createdb stock_trading_sim
   
   # Initialize with sample data
   psql -d stock_trading_sim -f database/init.sql
   ```

2. **Run Spring Boot backend:**
   ```bash
   cd backend
   mvn spring-boot:run
   ```

3. **Open frontend:**
   ```bash
   # Open index.html in browser
   # OR use local server
   python -m http.server 3000
   ```

---

## 🎯 **Testing the System**

### Frontend Features to Test:

1. **Dashboard:**
   - View portfolio summary
   - Execute quick trades
   - See top movers
   - Check recent activity

2. **Portfolio:**
   - Add new positions
   - Edit existing positions
   - View P&L calculations
   - Export portfolio data

3. **Market:**
   - Search for stocks
   - Filter by sector/market cap
   - Add stocks to watchlist
   - View real-time prices

4. **Analytics:**
   - Performance charts
   - Risk metrics
   - Trade history
   - Export reports

### Backend API Testing:

1. **Test API endpoints:**
   ```bash
   # Get all stocks
   curl http://localhost:8080/api/stocks
   
   # Get stock quote
   curl http://localhost:8080/api/stocks/AAPL
   
   # Get top gainers
   curl http://localhost:8080/api/stocks/gainers
   
   # Register user
   curl -X POST http://localhost:8080/api/users/register \
     -H "Content-Type: application/json" \
     -d '{"username":"test","email":"test@example.com","password":"test123","firstName":"Test","lastName":"User"}'
   ```

2. **Check health:**
   ```bash
   curl http://localhost:8080/actuator/health
   ```

---

## 📱 **Demo User Account**

### Default Demo User:
- **Username:** demo
- **Password:** demo123
- **Starting Balance:** $10,000
- **Email:** demo@stocksim.com

### Sample Portfolio:
- 100 shares of AAPL @ $150.00
- 50 shares of GOOGL @ $2800.00
- 200 shares of MSFT @ $300.00

---

## 🔧 **Troubleshooting**

### Common Issues:

1. **Frontend not loading:**
   - Check browser console for errors
   - Ensure all files are in the same directory
   - Try using a local server instead of file://

2. **Backend not starting:**
   - Check Java version (need Java 17+)
   - Ensure PostgreSQL is running
   - Check port 8080 is not in use

3. **Database connection issues:**
   - Verify PostgreSQL is running
   - Check database credentials
   - Ensure database exists

4. **API calls failing:**
   - Check backend is running on port 8080
   - Verify CORS settings
   - Check network connectivity

### Logs:
```bash
# Docker logs
docker-compose logs -f backend

# Maven logs
cd backend && mvn spring-boot:run
```

---

## 🎮 **Interactive Demo Scenarios**

### Scenario 1: New User Registration
1. Register a new user
2. Start with $10,000 balance
3. Buy some stocks
4. Monitor portfolio performance

### Scenario 2: Active Trading
1. Use demo account
2. Execute multiple trades
3. Watch real-time price updates
4. Analyze performance metrics

### Scenario 3: Portfolio Analysis
1. View existing positions
2. Check P&L calculations
3. Export portfolio data
4. Generate performance reports

---

## 📊 **Expected Output**

### Frontend Interface:
- Clean, modern trading dashboard
- Real-time stock price updates
- Interactive charts and graphs
- Responsive mobile design
- Toast notifications for actions

### Backend API:
- RESTful endpoints responding
- Real-time stock data updates
- User authentication working
- Database operations successful
- Health checks passing

### Database:
- Sample stocks loaded
- Demo user created
- Portfolio positions initialized
- Transaction history available

---

## 🚀 **Next Steps**

1. **Try the frontend demo** - Open index.html
2. **Test the full-stack** - Use docker-compose
3. **Customize the system** - Modify configurations
4. **Deploy to cloud** - Use provided deployment guides
5. **Add real API** - Integrate actual stock data providers

The system is fully functional and ready for demonstration!

