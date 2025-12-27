package org.example.userservice.service;

import org.example.userservice.dto.ChatResponse;
import org.example.userservice.model.Chat;
import org.example.userservice.repository.ChatRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatService {
    private final ChatRepository chatRepository;

    public ChatService(ChatRepository chatRepository) {
        this.chatRepository = chatRepository;
    }

    public List<ChatResponse> findByProfId(String profId) {
        return chatRepository.findByProfId(profId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ChatResponse> findByStudentId(String studentId) {
        return chatRepository.findByStudent1IdOrStudent2Id(studentId, studentId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ChatResponse findByBinomeId(String binomeId) {
        Chat chat = chatRepository.findByBinomeId(binomeId)
                .orElseThrow(() -> new RuntimeException("Chat not found"));
        return mapToResponse(chat);
    }

    private ChatResponse mapToResponse(Chat chat) {
        return ChatResponse.builder()
                .id(chat.getId())
                .binomeId(chat.getBinomeId())
                .profId(chat.getProfId())
                .student1Id(chat.getStudent1Id())
                .student2Id(chat.getStudent2Id())
                .classeId(chat.getClasseId())
                .build();
    }
}

