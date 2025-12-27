package org.example.userservice.controller;

import org.example.userservice.dto.MessageRequest;
import org.example.userservice.dto.MessageResponse;
import org.example.userservice.service.MessageService;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/message")
public class MessageController {
    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;

    public MessageController(MessageService messageService, SimpMessagingTemplate messagingTemplate) {
        this.messageService = messageService;
        this.messagingTemplate = messagingTemplate;
    }

    @PostMapping
    public MessageResponse create(@RequestBody MessageRequest dto) {
        MessageResponse response = messageService.create(dto);
        // Send to WebSocket subscribers
        messagingTemplate.convertAndSend("/topic/chat/" + dto.getChatId(), response);
        return response;
    }

    @GetMapping("/chat/{chatId}")
    public List<MessageResponse> getByChatId(@PathVariable String chatId) {
        return messageService.findByChatId(chatId);
    }

    @GetMapping("/{id}")
    public MessageResponse getById(@PathVariable String id) {
        return messageService.findById(id);
    }

}

