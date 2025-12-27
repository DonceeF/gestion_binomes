package org.example.userservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InvitationResponse {
    private String id;
    private String senderId;
    private String receiverId;
    private String classeId;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime respondedAt;
    // Additional info for frontend
    private String senderName;
    private String receiverName;
    private String classeName;
}

