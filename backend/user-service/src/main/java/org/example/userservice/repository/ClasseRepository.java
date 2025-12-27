package org.example.userservice.repository;

import org.example.userservice.model.Classe;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ClasseRepository extends MongoRepository<Classe, String> {
    List<Classe> findByProfId(String profId);
    List<Classe> findByStudentIdsContaining(String studentId);
}

