package com.audiosummarizer.controller;

import com.audiosummarizer.service.SummarizeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class SummarizeController {

    private final SummarizeService summarizeService;

    public SummarizeController(SummarizeService summarizeService) {
        this.summarizeService = summarizeService;
    }

    @PostMapping("/summarize")
    public ResponseEntity<Map<String, String>> summarize(@RequestBody Map<String, String> body) {
        String transcript = body.get("transcript");

        if (transcript == null || transcript.isBlank()) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("error", "Transcript must not be empty."));
        }

        try {
            String summary = summarizeService.summarize(transcript);
            return ResponseEntity.ok(Map.of("summary", summary));
        } catch (Exception e) {
            return ResponseEntity
                    .internalServerError()
                    .body(Map.of("error", "Failed to generate summary: " + e.getMessage()));
        }
    }
}
