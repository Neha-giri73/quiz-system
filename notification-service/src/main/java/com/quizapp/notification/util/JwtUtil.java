package com.quizapp.notification.util;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jws;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtUtil {
    @Value("${jwt.secret}")
    private String secret;
    @Value("${jwt.expiration}")
    private long expiration;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public String generateToken(String username, String role, Long userId) {
        Date now = new Date();
        return Jwts.builder().setSubject(username).claim("role", role).claim("userId", userId)
                .setIssuedAt(now).setExpiration(new Date(now.getTime() + expiration))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256).compact();
    }

    public boolean validateToken(String token) {
        try { return !isTokenExpired(token); } catch (Exception e) { return false; }
    }

    public String extractUsername(String token) {
        Claims c = extractAllClaims(token); return c != null ? c.getSubject() : null;
    }

    public String extractRole(String token) {
        Claims c = extractAllClaims(token); return c != null ? c.get("role", String.class) : null;
    }

    public Long extractUserId(String token) {
        Claims c = extractAllClaims(token);
        if (c == null) return null;
        Number id = c.get("userId", Number.class); return id != null ? id.longValue() : null;
    }

    public boolean isTokenExpired(String token) {
        Claims c = extractAllClaims(token);
        return c == null || c.getExpiration().before(new Date());
    }

    private Claims extractAllClaims(String token) {
        try {
            Jws<Claims> jws = Jwts.parserBuilder().setSigningKey(getSigningKey()).build().parseClaimsJws(token);
            return jws.getBody();
        } catch (Exception e) { return null; }
    }
}
