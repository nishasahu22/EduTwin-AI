//
//package com.edutwin.security;
//
//import com.edutwin.security.JwtService;
//import io.jsonwebtoken.Claims;
//import jakarta.servlet.FilterChain;
//import jakarta.servlet.ServletException;
//import jakarta.servlet.http.HttpServletRequest;
//import jakarta.servlet.http.HttpServletResponse;
//
//import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
//import org.springframework.security.core.authority.SimpleGrantedAuthority;
//import org.springframework.security.core.context.SecurityContextHolder;
//import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
//
//import org.springframework.stereotype.Component;
//import org.springframework.web.filter.OncePerRequestFilter;
//
//import java.io.IOException;
//import java.util.List;
//
//@Component
//public class JwtAuthenticationFilter extends OncePerRequestFilter {
//
//    private final JwtService jwtService;
//
//    public JwtAuthenticationFilter(JwtService jwtService) {
//        this.jwtService = jwtService;
//    }
//
//    @Override
//    protected void doFilterInternal(
//            HttpServletRequest request,
//            HttpServletResponse response,
//            FilterChain filterChain
//    ) throws ServletException, IOException {
//
//        String authHeader = request.getHeader("Authorization");
//
//        // Token nahi hai to request ko aage bhejo.
//        // Protected endpoint ko SecurityConfig reject karega.
//        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
//            filterChain.doFilter(request, response);
//            return;
//        }
//
//        String token = authHeader.substring(7);
//
//        try {
//            if (jwtService.isTokenValid(token)
//                    && SecurityContextHolder.getContext()
//                    .getAuthentication() == null) {
//
//                Claims claims = jwtService.extractClaims(token);
//                String email = claims.getSubject();
//                String role = claims.get("role", String.class);
//
//                if (email != null && role != null && !role.isBlank()) {
//
//                    UsernamePasswordAuthenticationToken authentication =
//                            new UsernamePasswordAuthenticationToken(
//                                    email,
//                                    null,
//                                    List.of(
//                                            new SimpleGrantedAuthority("ROLE_" + role)
//                                    )
//                            );
//
//                    authentication.setDetails(
//                            new WebAuthenticationDetailsSource()
//                                    .buildDetails(request)
//                    );
//
//                    SecurityContextHolder.getContext()
//                            .setAuthentication(authentication);
//                }
//            }
//        } catch (RuntimeException exception) {
//            // Invalid ya expired token par authentication set nahi hogi.
//            SecurityContextHolder.clearContext();
//        }
//
//        filterChain.doFilter(request, response);
//    }
//}


package com.edutwin.security;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        // DEBUG 1: Check whether filter is running
        System.out.println("JWT FILTER HIT");

        // DEBUG 2: Check whether Authorization header is present
        System.out.println("Authorization header present: "
                + (authHeader != null));

        // Token nahi hai to request ko aage bhejo
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

//        String token = authHeader.substring(7);
        String token = authHeader.substring(7).trim();

// Agar token ke around double quotes hain, unhe hatao
        if (token.length() >= 2
                && token.startsWith("\"")
                && token.endsWith("\"")) {
            token = token.substring(1, token.length() - 1).trim();
        }

        try {
            boolean tokenValid = jwtService.isTokenValid(token);
            System.out.println("JWT TOKEN VALID: " + tokenValid);

            if (tokenValid
                    && SecurityContextHolder.getContext()
                    .getAuthentication() == null) {

                Claims claims = jwtService.extractClaims(token);
                String email = claims.getSubject();
                String role = claims.get("role", String.class);

                if (email != null && role != null && !role.isBlank()) {

                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    email,
                                    null,
                                    List.of(
                                            new SimpleGrantedAuthority(
                                                    "ROLE_" + role
                                            )
                                    )
                            );

                    authentication.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    SecurityContextHolder.getContext()
                            .setAuthentication(authentication);

                    // DEBUG 3: Check whether authentication was set
                    System.out.println(
                            "JWT AUTHENTICATION SET FOR: " + email
                    );
                }
            }
        } catch (RuntimeException exception) {
            System.out.println("JWT VALIDATION FAILED: "
                    + exception.getClass().getSimpleName()
                    + " - " + exception.getMessage());

            SecurityContextHolder.clearContext();

            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write(
                    "{\"message\":\"Invalid or malformed JWT token. Please login again.\"}"
            );
            return;
        }

        filterChain.doFilter(request, response);
    }
}
