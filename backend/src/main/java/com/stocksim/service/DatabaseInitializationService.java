package com.stocksim.service;

import com.stocksim.entity.User;
import com.stocksim.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class DatabaseInitializationService implements CommandLineRunner {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private RealTimeStockDataService stockDataService;
    
    @Override
    public void run(String... args) throws Exception {
        initializeDatabase();
    }
    
    private void initializeDatabase() {
        // Initialize sample stocks
        stockDataService.initializeSampleStocks();
        
        // Create demo user if not exists
        if (!userRepository.existsByUsername("demo")) {
            User demoUser = new User();
            demoUser.setUsername("demo");
            demoUser.setEmail("demo@stocksim.com");
            demoUser.setPassword(passwordEncoder.encode("demo123"));
            demoUser.setFirstName("Demo");
            demoUser.setLastName("User");
            demoUser.setInitialBalance(10000.0);
            demoUser.setCurrentBalance(10000.0);
            demoUser.setIsActive(true);
            
            userRepository.save(demoUser);
            System.out.println("Demo user created: username=demo, password=demo123");
        }
        
        System.out.println("Database initialization completed!");
    }
}

