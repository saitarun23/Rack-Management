package backend.com.config;

import backend.com.security.JwtFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity // enables @PreAuthorize on controller/service methods
public class SecurityConfig {

	private final JwtFilter jwtFilter;

	public SecurityConfig(JwtFilter jwtFilter) {
		this.jwtFilter = jwtFilter;
	}

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
		http.csrf(
				csrf -> csrf.disable()).cors(
						cors -> cors.configurationSource(corsConfigurationSource()))
				.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
				.authorizeHttpRequests(auth -> auth.requestMatchers("/api/auth/login").permitAll()
						.requestMatchers("/api/auth/signup").permitAll().requestMatchers("/api/users/**")
						.hasRole("ADMIN").requestMatchers(HttpMethod.GET, "/api/categories/**").authenticated() // staff
																												// +
																												// admin
																												// can
																												// view
						.requestMatchers(HttpMethod.POST, "/api/categories/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.PUT, "/api/categories/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.PATCH, "/api/categories/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.DELETE, "/api/categories/**").hasRole("ADMIN")

						// add inside authorizeHttpRequests(...), alongside the existing category rules
						.requestMatchers(HttpMethod.GET, "/api/products/**").authenticated()
						.requestMatchers(HttpMethod.POST, "/api/products/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.PUT, "/api/products/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.PATCH, "/api/products/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.DELETE, "/api/products/**").hasRole("ADMIN")

						// add inside authorizeHttpRequests(...)
						.requestMatchers(HttpMethod.GET, "/api/warehouses/**", "/api/zones/**", "/api/racks/**",
								"/api/shelves/**", "/api/bins/**")
						.authenticated()
						.requestMatchers(HttpMethod.POST, "/api/warehouses/**", "/api/zones/**", "/api/racks/**",
								"/api/shelves/**", "/api/bins/**")
						.hasRole("ADMIN")
						.requestMatchers(HttpMethod.PUT, "/api/warehouses/**", "/api/zones/**", "/api/racks/**",
								"/api/shelves/**", "/api/bins/**")
						.hasRole("ADMIN").requestMatchers(HttpMethod.PATCH, "/api/racks/**", "/api/bins/**")
						.hasRole("ADMIN")
						.requestMatchers(HttpMethod.DELETE, "/api/warehouses/**", "/api/zones/**", "/api/racks/**",
								"/api/shelves/**", "/api/bins/**")
						.hasRole("ADMIN")

						// add inside authorizeHttpRequests(...)
						.requestMatchers(HttpMethod.GET, "/api/inventory-locations/**").authenticated()
						.requestMatchers(HttpMethod.POST, "/api/inventory-locations/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.PUT, "/api/inventory-locations/**").hasRole("ADMIN")
						.requestMatchers(HttpMethod.DELETE, "/api/inventory-locations/**").hasRole("ADMIN")

						// add inside authorizeHttpRequests(...)
						.requestMatchers(HttpMethod.GET, "/api/stock-movements/**").authenticated()
						.requestMatchers(HttpMethod.POST, "/api/stock-movements/stock-in",
								"/api/stock-movements/stock-out", "/api/stock-movements/transfer")
						.authenticated().requestMatchers(HttpMethod.POST, "/api/stock-movements/adjustment")
						.hasRole("ADMIN")

						// add inside authorizeHttpRequests(...)
						.requestMatchers(HttpMethod.GET, "/api/search/**").authenticated()

						// add inside authorizeHttpRequests(...)
						.requestMatchers(HttpMethod.GET, "/api/dashboard/**").authenticated()
						.requestMatchers(HttpMethod.GET, "/api/rack-map/**").authenticated().anyRequest()
						.authenticated())
				.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}

	@Bean
	public CorsConfigurationSource corsConfigurationSource() {
		CorsConfiguration config = new CorsConfiguration();
		config.setAllowedOrigins(List.of("http://localhost:5173"));
		config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
		config.setAllowedHeaders(List.of("*"));
		config.setAllowCredentials(true);

		UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
		source.registerCorsConfiguration("/**", config);
		return source;
	}
}