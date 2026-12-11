package com.example.bankunited.security;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JwtServiceTest {
    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService("dGVzdC1zZWNyZXQta2V5LXRlc3Qtc2VjcmV0LWtleS0zMg==", 900_000);
    }

    @Test
    void generatesAndValidatesToken() {
        String token = jwtService.generateToken("123", "User");

        assertEquals("123", jwtService.validateToken(token).getSubject());
        assertEquals("User", jwtService.validateToken(token).get("role", String.class));
    }

    @Test
    void rejectsInvalidToken() {
        assertThrows(JwtException.class, () -> jwtService.validateToken("not-a-jwt"));
    }

    @Test
    void rejectsExpiredToken() {
        Instant issuedAt = Instant.now().minusSeconds(120);
        String expiredToken = jwtService.generateToken(
                "123", "User", issuedAt, issuedAt.plusSeconds(60));

        assertThrows(JwtException.class, () -> jwtService.validateToken(expiredToken));
    }
}
