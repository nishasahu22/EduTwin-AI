
package com.edutwin.security;

import com.edutwin.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String generateToken(User user) {
        Date now = new Date();
        Date expiryDate = new Date(
                now.getTime() + expirationMs
        );

//        return Jwts.builder()
//                .subject(user.getEmail())
//                .claim("userId", user.getId())
//                .claim("role", user.getRole())
//                .issuedAt(now)
//                .expiration(expiryDate)
//                .signWith(getSigningKey())
//                .compact();

        String token = Jwts.builder()
                .subject(user.getEmail())
                .claim("userId", user.getId())
                .claim("role", user.getRole())
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();

        System.out.println("JWT GENERATED - key fingerprint: "
                + getKeyFingerprint());

        return token;
    }

    private String getKeyFingerprint() {
        try {
            byte[] keyBytes = Decoders.BASE64.decode(jwtSecret);

            byte[] hash = java.security.MessageDigest
                    .getInstance("SHA-256")
                    .digest(keyBytes);

            return java.util.HexFormat.of()
                    .formatHex(hash, 0, 4);

        } catch (Exception e) {
            throw new IllegalStateException(
                    "Unable to fingerprint JWT key", e);
        }
    }

//    public Claims extractClaims(String token) {
//        return Jwts.parser()
//                .verifyWith(getSigningKey())
//                .build()
//                .parseSignedClaims(token)
//                .getPayload();
//    }

    public Claims extractClaims(String token) {
        System.out.println("JWT VERIFY - key fingerprint: "
                + getKeyFingerprint());

        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String extractEmail(String token) {
        return extractClaims(token).getSubject();
    }


    public boolean isTokenValid(String token) {
        try {
            Claims claims = extractClaims(token);

            return claims.getSubject() != null
                    && claims.getExpiration() != null
                    && claims.getExpiration().after(new Date());

        } catch (Exception exception) {
            System.out.println("JWT ERROR TYPE: "
                    + exception.getClass().getSimpleName());
            System.out.println("JWT ERROR MESSAGE: "
                    + exception.getMessage());

            return false;
        }
    }

}
