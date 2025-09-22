# Backend Deployment Configuration

## Local Development Setup

### Prerequisites
- Java 17 or higher
- Maven 3.6 or higher
- PostgreSQL 12 or higher
- Redis (optional, for caching)

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd stock-trading-simulation
   ```

2. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb stock_trading_sim
   
   # Run initialization script
   psql -d stock_trading_sim -f database/init.sql
   ```

3. **Configure application properties**
   ```bash
   # Edit backend/src/main/resources/application.properties
   # Update database connection details if needed
   ```

4. **Run the application**
   ```bash
   cd backend
   mvn spring-boot:run
   ```

5. **Access the API**
   - Backend API: http://localhost:8080/api
   - Health check: http://localhost:8080/actuator/health

## Docker Deployment

### Using Docker Compose (Recommended)

1. **Start all services**
   ```bash
   docker-compose up -d
   ```

2. **Check logs**
   ```bash
   docker-compose logs -f backend
   ```

3. **Stop services**
   ```bash
   docker-compose down
   ```

### Manual Docker Build

1. **Build backend image**
   ```bash
   docker build -t stocksim-backend ./backend
   ```

2. **Run with database**
   ```bash
   docker run -d --name stocksim-postgres \
     -e POSTGRES_DB=stock_trading_sim \
     -e POSTGRES_USER=postgres \
     -e POSTGRES_PASSWORD=password \
     -p 5432:5432 postgres:15
   
   docker run -d --name stocksim-backend \
     -e SPRING_DATASOURCE_URL=jdbc:postgresql://host.docker.internal:5432/stock_trading_sim \
     -e SPRING_DATASOURCE_USERNAME=postgres \
     -e SPRING_DATASOURCE_PASSWORD=password \
     -p 8080:8080 stocksim-backend
   ```

## Cloud Deployment

### Heroku Deployment

1. **Create Heroku app**
   ```bash
   heroku create stocksim-backend
   ```

2. **Add PostgreSQL addon**
   ```bash
   heroku addons:create heroku-postgresql:hobby-dev
   ```

3. **Set environment variables**
   ```bash
   heroku config:set SPRING_PROFILES_ACTIVE=production
   heroku config:set JWT_SECRET=your-secret-key
   ```

4. **Deploy**
   ```bash
   git subtree push --prefix backend heroku main
   ```

### AWS Deployment

1. **Create RDS PostgreSQL instance**
2. **Deploy to Elastic Beanstalk**
3. **Configure environment variables**
4. **Set up load balancer**

### Google Cloud Deployment

1. **Create Cloud SQL PostgreSQL instance**
2. **Deploy to Cloud Run**
3. **Configure environment variables**
4. **Set up Cloud Load Balancing**

## Environment Variables

### Required Variables
- `SPRING_DATASOURCE_URL`: Database connection URL
- `SPRING_DATASOURCE_USERNAME`: Database username
- `SPRING_DATASOURCE_PASSWORD`: Database password
- `JWT_SECRET`: JWT signing secret

### Optional Variables
- `SPRING_REDIS_HOST`: Redis host (default: localhost)
- `SPRING_REDIS_PORT`: Redis port (default: 6379)
- `STOCK_API_KEY`: External stock API key
- `STOCK_API_BASE_URL`: External stock API base URL
- `CORS_ALLOWED_ORIGINS`: CORS allowed origins

## API Endpoints

### User Management
- `POST /api/users/register` - Register new user
- `GET /api/users/{id}` - Get user by ID
- `GET /api/users/username/{username}` - Get user by username
- `PUT /api/users/{id}/balance` - Update user balance

### Stock Data
- `GET /api/stocks` - Get all stocks
- `GET /api/stocks/{symbol}` - Get stock by symbol
- `GET /api/stocks/gainers` - Get top gainers
- `GET /api/stocks/losers` - Get top losers
- `GET /api/stocks/most-active` - Get most active stocks
- `GET /api/stocks/search?query={query}` - Search stocks
- `GET /api/stocks/sector/{sector}` - Get stocks by sector

### Trading
- `POST /api/trading/execute?userId={id}` - Execute trade
- `GET /api/trading/portfolio/{userId}` - Get user portfolio
- `POST /api/trading/portfolio/add` - Add position
- `DELETE /api/trading/portfolio/{userId}/{portfolioId}` - Remove position
- `GET /api/trading/transactions/{userId}` - Get transaction history
- `GET /api/trading/portfolio/value/{userId}` - Get portfolio value
- `GET /api/trading/portfolio/pnl/{userId}` - Get portfolio P&L

## Monitoring and Health Checks

### Health Endpoints
- `GET /actuator/health` - Application health
- `GET /actuator/info` - Application info
- `GET /actuator/metrics` - Application metrics

### Logging
- Logs are written to console and can be configured for file output
- Log levels can be adjusted via environment variables

## Security Considerations

1. **Database Security**
   - Use strong passwords
   - Enable SSL connections
   - Restrict network access

2. **API Security**
   - Implement rate limiting
   - Use HTTPS in production
   - Validate all inputs

3. **Environment Security**
   - Keep secrets in environment variables
   - Use different secrets for different environments
   - Regularly rotate secrets

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Check database is running
   - Verify connection string
   - Check firewall settings

2. **Port Conflicts**
   - Change port in application.properties
   - Check if port is already in use

3. **Memory Issues**
   - Increase JVM heap size
   - Monitor memory usage
   - Optimize queries

### Logs
- Check application logs for errors
- Monitor database logs
- Check system resource usage

