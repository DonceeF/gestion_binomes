package org.example.userservice.controller;

import org.example.userservice.dto.ChatResponse;
import org.example.userservice.service.ChatService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @GetMapping("/prof/{profId}")
    public List<ChatResponse> getByProfId(@PathVariable String profId) {
        return chatService.findByProfId(profId);
    }

    @GetMapping("/student/{studentId}")
    public List<ChatResponse> getByStudentId(@PathVariable String studentId) {
        return chatService.findByStudentId(studentId);
    }

    @GetMapping("/binome/{binomeId}")
    public ChatResponse getByBinomeId(@PathVariable String binomeId) {
        return chatService.findByBinomeId(binomeId);
    }
}

