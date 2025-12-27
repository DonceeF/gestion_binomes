package org.example.userservice.service;

import org.example.userservice.dto.BinomeRequest;
import org.example.userservice.dto.InvitationRequest;
import org.example.userservice.dto.InvitationResponse;
import org.example.userservice.model.Binome;
import org.example.userservice.model.Classe;
import org.example.userservice.model.Invitation;
import org.example.userservice.model.User;
import org.example.userservice.repository.BinomeRepository;
import org.example.userservice.repository.ClasseRepository;
import org.example.userservice.repository.InvitationRepository;
import org.example.userservice.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class InvitationService {
    private final InvitationRepository invitationRepository;
    private final UserRepository userRepository;
    private final ClasseRepository classeRepository;
    private final BinomeService binomeService;
    private final BinomeRepository binomeRepository;

    public InvitationService(InvitationRepository invitationRepository,
                            UserRepository userRepository,
                            ClasseRepository classeRepository,
                            BinomeService binomeService,
                            BinomeRepository binomeRepository) {
        this.invitationRepository = invitationRepository;
        this.userRepository = userRepository;
        this.classeRepository = classeRepository;
        this.binomeService = binomeService;
        this.binomeRepository = binomeRepository;
    }

    public InvitationResponse create(String senderId, InvitationRequest dto) {
        // Validate sender exists
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found"));

        // Validate receiver exists
        User receiver = userRepository.findById(dto.getReceiverId())
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        // Validate classe exists
        Classe classe = classeRepository.findById(dto.getClasseId())
                .orElseThrow(() -> new RuntimeException("Classe not found"));

        // Check if there's already a pending invitation
        Optional<Invitation> existingInvitation = invitationRepository
                .findBySenderIdAndReceiverIdAndClasseIdAndStatus(
                        senderId, dto.getReceiverId(), dto.getClasseId(), "PENDING");
        if (existingInvitation.isPresent()) {
            throw new RuntimeException("Invitation already sent");
        }

        // Check if reverse invitation exists (receiver already invited sender)
        Optional<Invitation> reverseInvitation = invitationRepository
                .findBySenderIdAndReceiverIdAndClasseIdAndStatus(
                        dto.getReceiverId(), senderId, dto.getClasseId(), "PENDING");
        if (reverseInvitation.isPresent()) {
            throw new RuntimeException("This student has already sent you an invitation");
        }

        // Check if either student already has a binome in this specific class
        List<Binome> allBinomes = binomeRepository.findAll();
        boolean senderHasBinomeInClass = allBinomes.stream()
                .anyMatch(b -> b.getClasseId().equals(dto.getClasseId()) &&
                              (b.getStudent1Id().equals(senderId) || b.getStudent2Id().equals(senderId)));
        boolean receiverHasBinomeInClass = allBinomes.stream()
                .anyMatch(b -> b.getClasseId().equals(dto.getClasseId()) &&
                              (b.getStudent1Id().equals(dto.getReceiverId()) || 
                               b.getStudent2Id().equals(dto.getReceiverId())));

        if (senderHasBinomeInClass) {
            throw new RuntimeException("You already have a binome in this class");
        }
        if (receiverHasBinomeInClass) {
            throw new RuntimeException("This student already has a binome in this class");
        }

        // Create invitation
        Invitation invitation = Invitation.builder()
                .senderId(senderId)
                .receiverId(dto.getReceiverId())
                .classeId(dto.getClasseId())
                .status("PENDING")
                .createdAt(LocalDateTime.now())
                .build();

        Invitation saved = invitationRepository.save(invitation);
        return mapToResponse(saved);
    }

    public InvitationResponse accept(String invitationId, String receiverId) {
        Invitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new RuntimeException("Invitation not found"));

        if (!invitation.getReceiverId().equals(receiverId)) {
            throw new RuntimeException("You are not authorized to accept this invitation");
        }

        if (!"PENDING".equals(invitation.getStatus())) {
            throw new RuntimeException("Invitation is not pending");
        }

        // Create binome
        binomeService.create(BinomeRequest.builder()
                .student1Id(invitation.getSenderId())
                .student2Id(invitation.getReceiverId())
                .classeId(invitation.getClasseId())
                .build());

        // Update invitation status
        invitation.setStatus("ACCEPTED");
        invitation.setRespondedAt(LocalDateTime.now());
        Invitation updated = invitationRepository.save(invitation);

        // Reject any other pending invitations for these students in this class
        List<Invitation> otherInvitations = invitationRepository.findAll().stream()
                .filter(inv -> !inv.getId().equals(invitationId) &&
                              inv.getClasseId().equals(invitation.getClasseId()) &&
                              "PENDING".equals(inv.getStatus()) &&
                              (inv.getSenderId().equals(invitation.getSenderId()) ||
                               inv.getReceiverId().equals(invitation.getSenderId()) ||
                               inv.getSenderId().equals(invitation.getReceiverId()) ||
                               inv.getReceiverId().equals(invitation.getReceiverId())))
                .collect(Collectors.toList());

        for (Invitation inv : otherInvitations) {
            inv.setStatus("REJECTED");
            inv.setRespondedAt(LocalDateTime.now());
            invitationRepository.save(inv);
        }

        return mapToResponse(updated);
    }

    public InvitationResponse reject(String invitationId, String receiverId) {
        Invitation invitation = invitationRepository.findById(invitationId)
                .orElseThrow(() -> new RuntimeException("Invitation not found"));

        if (!invitation.getReceiverId().equals(receiverId)) {
            throw new RuntimeException("You are not authorized to reject this invitation");
        }

        if (!"PENDING".equals(invitation.getStatus())) {
            throw new RuntimeException("Invitation is not pending");
        }

        invitation.setStatus("REJECTED");
        invitation.setRespondedAt(LocalDateTime.now());
        Invitation updated = invitationRepository.save(invitation);
        return mapToResponse(updated);
    }

    public List<InvitationResponse> getPendingInvitations(String studentId) {
        return invitationRepository.findByReceiverIdAndStatus(studentId, "PENDING")
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<InvitationResponse> getSentInvitations(String studentId) {
        return invitationRepository.findBySenderIdAndStatus(studentId, "PENDING")
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private InvitationResponse mapToResponse(Invitation invitation) {
        User sender = userRepository.findById(invitation.getSenderId()).orElse(null);
        User receiver = userRepository.findById(invitation.getReceiverId()).orElse(null);
        Classe classe = classeRepository.findById(invitation.getClasseId()).orElse(null);

        return InvitationResponse.builder()
                .id(invitation.getId())
                .senderId(invitation.getSenderId())
                .receiverId(invitation.getReceiverId())
                .classeId(invitation.getClasseId())
                .status(invitation.getStatus())
                .createdAt(invitation.getCreatedAt())
                .respondedAt(invitation.getRespondedAt())
                .senderName(sender != null ? sender.getPrenom() + " " + sender.getNom() : "")
                .receiverName(receiver != null ? receiver.getPrenom() + " " + receiver.getNom() : "")
                .classeName(classe != null ? classe.getNom() : "")
                .build();
    }

}

