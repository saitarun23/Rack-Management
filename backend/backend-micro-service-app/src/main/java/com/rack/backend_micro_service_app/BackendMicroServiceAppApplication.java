package com.rack.backend_micro_service_app;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "backend")
@EnableDiscoveryClient
@EntityScan(basePackages = "backend.com.entity")
@EnableJpaRepositories(basePackages = "backend.com.repository")
public class BackendMicroServiceAppApplication {

	public static void main(String[] args) {
		SpringApplication.run(BackendMicroServiceAppApplication.class, args);
		System.err.println("backend microservice up!  8181");
	}

}
