package org.example.userservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserRequest {
    private String nom;
    private String prenom;
    private String email;
    private String role;
    private String password;
    private boolean active;
    private boolean hadBinome;
    private String classeId;
}
