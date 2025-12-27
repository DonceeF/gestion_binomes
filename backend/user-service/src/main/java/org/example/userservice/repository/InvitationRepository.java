package org.example.userservice.repository;

import org.example.userservice.model.Invitation;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface InvitationRepository extends MongoRepository<Invitation, String> {
    List<Invitation> findByReceiverIdAndStatus(String receiverId, String status);
    List<Invitation> findBySenderIdAndStatus(String senderId, String status);
    List<Invitation> findByReceiverId(String receiverId);
    List<Invitation> findBySenderId(String senderId);
    Optional<Invitation> findBySenderIdAndReceiverIdAndClasseIdAndStatus(
            String senderId, String receiverId, String classeId, String status);
}

