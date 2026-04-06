package com.audiosummarizer;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@TestPropertySource(properties = {
    "anthropic.api-key=test-key-placeholder"
})
class AudioSummarizerApplicationTests {

    @Test
    void contextLoads() {
        // Verifies the Spring context starts correctly
    }
}
