package org.example.userservice.controller;

import org.example.userservice.dto.InvitationRequest;
import org.example.userservice.dto.InvitationResponse;
import org.example.userservice.model.User;
import org.example.userservice.repository.UserRepository;
import org.example.userservice.service.InvitationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/invitation")
@CrossOrigin(origins = "http://localhost:5173")
public class InvitationController {
    private final InvitationService invitationService;
    private final UserRepository userRepository;

    public InvitationController(InvitationService invitationService, UserRepository userRepository) {
        this.invitationService = invitationService;
        this.userRepository = userRepository;
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody InvitationRequest dto) {
        try {
            String senderId = getCurrentUserId();
            if (senderId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not authenticated");
            }
            
            InvitationResponse response = invitationService.create(senderId, dto);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @PostMapping("/{invitationId}/accept")
    public ResponseEntity<?> accept(@PathVariable String invitationId) {
        try {
            String receiverId = getCurrentUserId();
            if (receiverId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not authenticated");
            }
            
            InvitationResponse response = invitationService.accept(invitationId, receiverId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @PostMapping("/{invitationId}/reject")
    public ResponseEntity<?> reject(@PathVariable String invitationId) {
        try {
            String receiverId = getCurrentUserId();
            if (receiverId == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not authenticated");
            }
            
            InvitationResponse response = invitationService.reject(invitationId, receiverId);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<List<InvitationResponse>> getPendingInvitations() {
        String studentId = getCurrentUserId();
        if (studentId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(invitationService.getPendingInvitations(studentId));
    }

    @GetMapping("/sent")
    public ResponseEntity<List<InvitationResponse>> getSentInvitations() {
        String studentId = getCurrentUserId();
        if (studentId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(invitationService.getSentInvitations(studentId));
    }

    // Helper method to get current user ID from SecurityContext
    private String getCurrentUserId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        
        String email = authentication.getName();
        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        return user != null ? user.getId() : null;
    }
}

