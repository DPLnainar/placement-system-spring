package com.placementos;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PlacementOsApplication {

	public static void main(String[] args) {
		SpringApplication.run(PlacementOsApplication.class, args);
	}
}
