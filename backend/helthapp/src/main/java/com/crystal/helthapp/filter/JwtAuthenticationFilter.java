package com.crystal.helthapp.filter;

import com.crystal.helthapp.service.JwtService;
import com.crystal.helthapp.entity.User;
import com.crystal.helthapp.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collections;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;
    
    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        
        try {
            final String authHeader = request.getHeader("Authorization");
            String jwt = null;
            final String userEmail;

            System.out.println("=== JWT Filter Start ===");
            System.out.println("Request URL: " + request.getRequestURL());
            System.out.println("Authorization Header: " + authHeader);
            System.out.println("Request Method: " + request.getMethod());
            System.out.println("Request URI: " + request.getRequestURI());

            // 1. Authorization 헤더에서 토큰 확인
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                jwt = authHeader.substring(7);
                System.out.println("JWT token found in Authorization header");
            } else {
                // 2. httpOnly 쿠키에서 토큰 확인 (마이그레이션 지원)
                Cookie[] cookies = request.getCookies();
                System.out.println("Cookie count: " + (cookies != null ? cookies.length : 0));
                if (cookies != null) {
                    System.out.println("Total cookies received: " + cookies.length);
                    for (Cookie cookie : cookies) {
                        String cookieValue = cookie.getValue();
                        String displayValue = (cookieValue != null && cookieValue.length() > 20) 
                            ? cookieValue.substring(0, 20) + "..." 
                            : cookieValue;
                        System.out.println("Cookie name: " + cookie.getName() + ", value: " + displayValue);
                        
                        if ("access_token".equals(cookie.getName()) && cookieValue != null && !cookieValue.trim().isEmpty()) {
                            jwt = cookieValue;
                            System.out.println("JWT token found in cookie: " + cookie.getName());
                            break;
                        }
                    }
                } else {
                    System.out.println("No cookies sent");
                }
            }
            
            if (jwt == null) {
                System.out.println("No JWT token found (header or cookie)");
                filterChain.doFilter(request, response);
                return;
            }
            
            try {
                userEmail = jwtService.extractEmail(jwt);
            } catch (Exception e) {
                System.err.println("Failed to extract email from JWT token: " + e.getMessage());
                filterChain.doFilter(request, response);
                return;
            }

            if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                System.out.println("Email extracted from JWT token: " + userEmail);
                User user = userRepository.findByEmail(userEmail).orElse(null);
                System.out.println("User found in database: " + (user != null ? user.getId() + " - " + user.getEmail() : "null"));
                
                if (user != null && jwtService.validateToken(jwt, userEmail)) {
                    System.out.println("JWT token validation successful, setting authentication");
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            user,
                            null,
                            Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
                    );
                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request)
                    );
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                } else {
                    System.out.println("JWT token validation failed or user not found");
                    if (user == null) {
                        System.out.println("User not found in database: " + userEmail);
                    } else {
                        System.out.println("JWT token validation failed");
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("=== JWT Filter Exception ===");
            System.err.println("Exception in JWT filter: " + e.getMessage());
            System.err.println("Exception type: " + e.getClass().getSimpleName());
            System.err.println("Request URL: " + request.getRequestURL());
            System.err.println("Request Method: " + request.getMethod());
            e.printStackTrace();
            // Continue filter chain even if exception occurs
        }
        
        filterChain.doFilter(request, response);
    }
}
