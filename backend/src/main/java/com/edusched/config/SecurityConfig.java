package com.edusched.config;

import com.edusched.security.JwtAuthEntryPoint;
import com.edusched.security.JwtAuthenticationFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthFilter;
    private final AuthenticationProvider authenticationProvider;
    private final JwtAuthEntryPoint jwtAuthEntryPoint;

    private static final String[] PUBLIC_URLS = {
            "/auth/**",
            "/v3/api-docs/**",
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/swagger-resources/**",
            "/webjars/**"
    };

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)
            .exceptionHandling(ex -> ex.authenticationEntryPoint(jwtAuthEntryPoint))
            .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers(PUBLIC_URLS).permitAll()

                // Admin-only: mutating operations on master data
                .requestMatchers(HttpMethod.POST,   "/teachers/**", "/subjects/**",
                                                    "/departments/**", "/classrooms/**",
                                                    "/sections/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT,    "/teachers/**", "/subjects/**",
                                                    "/departments/**", "/classrooms/**",
                                                    "/sections/**", "/working-hours/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/teachers/**", "/subjects/**",
                                                    "/departments/**", "/classrooms/**",
                                                    "/sections/**").hasRole("ADMIN")

                // Timetable generation: admin only
                .requestMatchers(HttpMethod.POST, "/timetable/generate").hasRole("ADMIN")

                // Leave approval: admin only
                .requestMatchers(HttpMethod.PUT, "/leave/**").hasRole("ADMIN")

                // All authenticated users can GET
                .anyRequest().authenticated()
            )
            .authenticationProvider(authenticationProvider)
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
