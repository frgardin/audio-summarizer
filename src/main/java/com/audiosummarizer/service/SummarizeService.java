package com.audiosummarizer.service;

import com.anthropic.client.AnthropicClient;
import com.anthropic.models.messages.Message;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.Model;
import com.anthropic.models.messages.TextBlock;
import org.springframework.stereotype.Service;

@Service
public class SummarizeService {

    private static final String SYSTEM_PROMPT =
            "You are a concise meeting and conversation summarizer. " +
            "Given a speech transcript, produce a clear, well-structured summary " +
            "that captures the key points, decisions, and action items. " +
            "Use bullet points where appropriate. Be concise but comprehensive.";

    private final AnthropicClient anthropicClient;

    public SummarizeService(AnthropicClient anthropicClient) {
        this.anthropicClient = anthropicClient;
    }

    public String summarize(String transcript) {
        MessageCreateParams params = MessageCreateParams.builder()
                .model(Model.CLAUDE_SONNET_4_6)
                .maxTokens(1024L)
                .system(SYSTEM_PROMPT)
                .addUserMessage("Please summarize the following transcript:\n\n" + transcript)
                .build();

        Message response = anthropicClient.messages().create(params);

        return response.content().stream()
                .flatMap(block -> block.text().stream())
                .map(TextBlock::text)
                .findFirst()
                .orElse("No summary was generated.");
    }
}
