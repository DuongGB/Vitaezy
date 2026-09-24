package com.vitaezy;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class VitaezyApplication {

    public static void main(String[] args) {
        SpringApplication.run(VitaezyApplication.class, args);
    }

}
