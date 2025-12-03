package com.example.user_service.repository;

import com.example.user_service.model.UserItem;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface  UserRepository extends MongoRepository<UserItem, String> {
}
