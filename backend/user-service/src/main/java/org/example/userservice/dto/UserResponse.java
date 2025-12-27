package org.example.userservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private String id;
    private String nom;
    private String prenom;
    private String email;
    private String role;
    private boolean active;
    private boolean hadBinome;
    private String classeId;
}
