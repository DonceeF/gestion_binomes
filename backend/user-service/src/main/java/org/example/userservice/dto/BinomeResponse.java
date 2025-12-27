package org.example.userservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BinomeResponse {
    private String id;
    private String student1Id;
    private String student2Id;
    private String classeId;
    private String profId;
}

