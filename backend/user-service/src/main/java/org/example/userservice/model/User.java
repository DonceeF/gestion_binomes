package org.example.userservice.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(value = "user")
@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
public class User {
    @Id
   private String id;
   private String nom;
   private String prenom;
   private String email;
   private String role;
   private String password;
   private boolean active;
   private boolean hadBinome;
   private String classeId;
 }

