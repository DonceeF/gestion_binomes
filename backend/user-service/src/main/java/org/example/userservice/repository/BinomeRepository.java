package org.example.userservice.repository;

import org.example.userservice.model.Binome;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BinomeRepository extends MongoRepository<Binome, String> {
    List<Binome> findByClasseId(String classeId);
    List<Binome> findByProfId(String profId);
}

