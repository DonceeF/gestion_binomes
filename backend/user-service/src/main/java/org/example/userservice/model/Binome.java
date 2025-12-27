package org.example.userservice.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(value = "binome")
@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
public class Binome {
    @Id
    private String id;
    private String student1Id;
    private String student2Id;
    private String classeId;
    private String profId;
}

