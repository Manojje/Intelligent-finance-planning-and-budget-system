package com.finance;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure
        .SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation
        .EnableAsync;
import org.springframework.scheduling.concurrent
        .ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

@EnableAsync
@SpringBootApplication
public class FinancialPlanningApplication {

    public static void main(String[] args) {
        SpringApplication.run(
                FinancialPlanningApplication.class,
                args);
    }

    // ==========================================
    // ASYNC EXECUTOR FOR EMAIL
    // ✅ This bean is required by
    // @Async("emailTaskExecutor") in
    // EmailService. Without it Spring throws:
    // "No bean named emailTaskExecutor available"
    // ==========================================

    @Bean(name = "emailTaskExecutor")
    public Executor emailTaskExecutor() {
        ThreadPoolTaskExecutor executor =
                new ThreadPoolTaskExecutor();
        // 2 threads always alive for email
        executor.setCorePoolSize(2);
        // Burst up to 4 if queue fills
        executor.setMaxPoolSize(4);
        // Queue up to 50 emails before rejecting
        executor.setQueueCapacity(50);
        executor.setThreadNamePrefix(
                "email-async-");
        executor.initialize();
        return executor;
    }
}