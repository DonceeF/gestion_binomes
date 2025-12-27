package org.example.userservice.service;

import org.example.userservice.model.User;
import org.example.userservice.repository.UserRepository;
import org.example.userservice.util.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository,
                       JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
    }

    public String login(String email, String password) {
        // Trim and normalize email
        String trimmedEmail = email != null ? email.trim() : "";
        String normalizedEmail = trimmedEmail.toLowerCase();
        String trimmedPassword = password != null ? password.trim() : "";
        
        logger.info("Login attempt for email: {} (normalized: {})", trimmedEmail, normalizedEmail);
        
        // Try exact match first (most common case), then case-insensitive lookup
        User user = userRepository.findByEmail(trimmedEmail)
                .orElseGet(() -> {
                    logger.debug("Exact match failed, trying case-insensitive lookup");
                    return userRepository.findByEmailIgnoreCase(normalizedEmail)
                            .orElseThrow(() -> {
                                logger.error("User not found for email: {} (tried: {} and {})", 
                                        trimmedEmail, trimmedEmail, normalizedEmail);
                                return new RuntimeException("User not found");
                            });
                });

        logger.info("User found: {} with email: {}", user.getId(), user.getEmail());

        if (user.getPassword() == null || user.getPassword().isEmpty()) {
            logger.error("User password is null or empty for user: {}", user.getEmail());
            throw new RuntimeException("User password not set");
        }

        // Plain text password comparison (no encryption)
        boolean passwordMatches = trimmedPassword.equals(user.getPassword());
        
        if (!passwordMatches) {
            logger.error("Password mismatch for user: {}. Expected: [{}], Got: [{}]", 
                    user.getEmail(), user.getPassword(), trimmedPassword);
            throw new RuntimeException("Invalid credentials");
        }

        logger.info("Login successful for user: {}", user.getEmail());
        return jwtUtil.generateToken(user.getEmail());
    }

    public User getUserByEmail(String email) {
        String normalizedEmail = email != null ? email.trim().toLowerCase() : "";
        return userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
