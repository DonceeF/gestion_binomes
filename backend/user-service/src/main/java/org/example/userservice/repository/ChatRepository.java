package org.example.userservice.repository;

import org.example.userservice.model.Chat;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ChatRepository extends MongoRepository<Chat, String> {
    Optional<Chat> findByBinomeId(String binomeId);
    List<Chat> findByProfId(String profId);
    List<Chat> findByStudent1IdOrStudent2Id(String student1Id, String student2Id);
}

