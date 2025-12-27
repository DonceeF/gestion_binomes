package org.example.userservice.service;

import org.example.userservice.dto.MessageRequest;
import org.example.userservice.dto.MessageResponse;
import org.example.userservice.model.Message;
import org.example.userservice.repository.MessageRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MessageService {
    private final MessageRepository messageRepository;

    public MessageService(MessageRepository messageRepository) {
        this.messageRepository = messageRepository;
    }

    public MessageResponse create(MessageRequest dto) {
        Message message = Message.builder()
                .chatId(dto.getChatId())
                .senderId(dto.getSenderId())
                .content(dto.getContent())
                .timestamp(LocalDateTime.now())
                .build();

        return mapToResponse(messageRepository.save(message));
    }

    public List<MessageResponse> findByChatId(String chatId) {
        return messageRepository.findByChatIdOrderByTimestampAsc(chatId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public MessageResponse findById(String id) {
        Message message = messageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        return mapToResponse(message);
    }

    private MessageResponse mapToResponse(Message message) {
        return MessageResponse.builder()
                .id(message.getId())
                .chatId(message.getChatId())
                .senderId(message.getSenderId())
                .content(message.getContent())
                .timestamp(message.getTimestamp())
                .build();
    }
}

