-- Database creation script for Stock Trading Simulation System
-- Run this script to create the database and user

-- Create database
CREATE DATABASE stock_trading_sim;

-- Create user (optional, you can use existing postgres user)
-- CREATE USER stocksim_user WITH PASSWORD 'stocksim_password';
-- GRANT ALL PRIVILEGES ON DATABASE stock_trading_sim TO stocksim_user;

-- Connect to the database
\c stock_trading_sim;

-- Create tables
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    initial_balance DECIMAL(10,2) DEFAULT 10000.00,
    current_balance DECIMAL(10,2) DEFAULT 10000.00,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stocks (
    id BIGSERIAL PRIMARY KEY,
    symbol VARCHAR(10) UNIQUE NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    current_price DECIMAL(10,2) NOT NULL,
    previous_close DECIMAL(10,2),
    day_change DECIMAL(10,2),
    day_change_percentage DECIMAL(5,2),
    volume BIGINT,
    avg_volume BIGINT,
    market_cap BIGINT,
    pe_ratio DECIMAL(5,2),
    high_52_week DECIMAL(10,2),
    low_52_week DECIMAL(10,2),
    sector VARCHAR(100),
    industry VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS portfolios (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(10) NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    shares INTEGER NOT NULL,
    avg_price DECIMAL(10,2) NOT NULL,
    current_price DECIMAL(10,2) NOT NULL,
    market_value DECIMAL(10,2),
    cost_basis DECIMAL(10,2),
    pnl DECIMAL(10,2),
    pnl_percentage DECIMAL(5,2),
    purchase_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, symbol)
);

CREATE TABLE IF NOT EXISTS transactions (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(10) NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    total_value DECIMAL(10,2) NOT NULL,
    transaction_type VARCHAR(10) NOT NULL CHECK (transaction_type IN ('BUY', 'SELL')),
    order_type VARCHAR(10) NOT NULL CHECK (order_type IN ('MARKET', 'LIMIT')),
    status VARCHAR(20) NOT NULL CHECK (status IN ('PENDING', 'EXECUTED', 'CANCELLED', 'FAILED')),
    executed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS watchlists (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(10) NOT NULL,
    company_name VARCHAR(200) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, symbol)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_stocks_symbol ON stocks(symbol);
CREATE INDEX IF NOT EXISTS idx_stocks_sector ON stocks(sector);
CREATE INDEX IF NOT EXISTS idx_portfolios_user_id ON portfolios(user_id);
CREATE INDEX IF NOT EXISTS idx_portfolios_symbol ON portfolios(symbol);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_symbol ON transactions(symbol);
CREATE INDEX IF NOT EXISTS idx_transactions_executed_at ON transactions(executed_at);
CREATE INDEX IF NOT EXISTS idx_watchlists_user_id ON watchlists(user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stocks_updated_at BEFORE UPDATE ON stocks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_portfolios_updated_at BEFORE UPDATE ON portfolios
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data
INSERT INTO stocks (symbol, company_name, current_price, sector, volume, market_cap, is_active) VALUES
('AAPL', 'Apple Inc.', 150.00, 'Technology', 50000000, 2500000000000, true),
('GOOGL', 'Alphabet Inc.', 2800.00, 'Technology', 2000000, 1800000000000, true),
('MSFT', 'Microsoft Corporation', 300.00, 'Technology', 30000000, 2200000000000, true),
('AMZN', 'Amazon.com Inc.', 3200.00, 'Consumer', 15000000, 1600000000000, true),
('TSLA', 'Tesla Inc.', 800.00, 'Automotive', 25000000, 800000000000, true),
('META', 'Meta Platforms Inc.', 350.00, 'Technology', 20000000, 900000000000, true),
('NVDA', 'NVIDIA Corporation', 450.00, 'Technology', 35000000, 1100000000000, true),
('NFLX', 'Netflix Inc.', 400.00, 'Entertainment', 8000000, 180000000000, true),
('AMD', 'Advanced Micro Devices', 120.00, 'Technology', 40000000, 200000000000, true),
('INTC', 'Intel Corporation', 50.00, 'Technology', 25000000, 200000000000, true)
ON CONFLICT (symbol) DO NOTHING;

-- Create demo user
INSERT INTO users (username, email, password, first_name, last_name, initial_balance, current_balance, is_active) VALUES
('demo', 'demo@stocksim.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDi', 'Demo', 'User', 10000.00, 10000.00, true)
ON CONFLICT (username) DO NOTHING;

-- Grant permissions (if using separate user)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO stocksim_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO stocksim_user;

