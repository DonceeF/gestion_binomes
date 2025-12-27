package org.example.userservice.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(value = "invitation")
@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
public class Invitation {
    @Id
    private String id;
    private String senderId; // Student who sends the invitation
    private String receiverId; // Student who receives the invitation
    private String classeId;
    private String status; // PENDING, ACCEPTED, REJECTED
    private LocalDateTime createdAt;
    private LocalDateTime respondedAt;
}

