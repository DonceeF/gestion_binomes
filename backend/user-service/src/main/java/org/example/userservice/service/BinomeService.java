package org.example.userservice.service;

import org.example.userservice.dto.BinomeRequest;
import org.example.userservice.dto.BinomeResponse;
import org.example.userservice.model.Binome;
import org.example.userservice.model.Chat;
import org.example.userservice.model.Classe;
import org.example.userservice.model.User;
import org.example.userservice.repository.BinomeRepository;
import org.example.userservice.repository.ChatRepository;
import org.example.userservice.repository.ClasseRepository;
import org.example.userservice.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BinomeService {
    private final BinomeRepository binomeRepository;
    private final UserRepository userRepository;
    private final ClasseRepository classeRepository;
    private final ChatRepository chatRepository;

    public BinomeService(BinomeRepository binomeRepository,
                        UserRepository userRepository,
                        ClasseRepository classeRepository,
                        ChatRepository chatRepository) {
        this.binomeRepository = binomeRepository;
        this.userRepository = userRepository;
        this.classeRepository = classeRepository;
        this.chatRepository = chatRepository;
    }

    @Transactional
    public BinomeResponse create(BinomeRequest dto) {
        // Validate students exist and are STUDENTS
        User student1 = userRepository.findById(dto.getStudent1Id())
                .orElseThrow(() -> new RuntimeException("Student 1 not found"));
        User student2 = userRepository.findById(dto.getStudent2Id())
                .orElseThrow(() -> new RuntimeException("Student 2 not found"));

        if (!"STUDENT".equals(student1.getRole()) || !"STUDENT".equals(student2.getRole())) {
            throw new RuntimeException("Both users must be students");
        }

        // Check if either student already has a binome in THIS SPECIFIC CLASS
        List<Binome> allBinomes = binomeRepository.findAll();
        boolean student1HasBinomeInClass = allBinomes.stream()
                .anyMatch(b -> b.getClasseId().equals(dto.getClasseId()) &&
                              (b.getStudent1Id().equals(dto.getStudent1Id()) || 
                               b.getStudent2Id().equals(dto.getStudent1Id())));
        boolean student2HasBinomeInClass = allBinomes.stream()
                .anyMatch(b -> b.getClasseId().equals(dto.getClasseId()) &&
                              (b.getStudent1Id().equals(dto.getStudent2Id()) || 
                               b.getStudent2Id().equals(dto.getStudent2Id())));
        
        if (student1HasBinomeInClass || student2HasBinomeInClass) {
            throw new RuntimeException("One or both students already have a binome in this class");
        }

        // Validate classe exists
        Classe classe = classeRepository.findById(dto.getClasseId())
                .orElseThrow(() -> new RuntimeException("Classe not found"));

        // Create binome
        Binome binome = Binome.builder()
                .student1Id(dto.getStudent1Id())
                .student2Id(dto.getStudent2Id())
                .classeId(dto.getClasseId())
                .profId(classe.getProfId())
                .build();

        Binome saved = binomeRepository.save(binome);

        // Note: We don't update hadBinome flag anymore since students can have multiple binomes (one per class)
        // The hadBinome flag is now class-specific, not global

        // Create chat for binome with prof
        Chat chat = Chat.builder()
                .binomeId(saved.getId())
                .profId(classe.getProfId())
                .student1Id(dto.getStudent1Id())
                .student2Id(dto.getStudent2Id())
                .classeId(dto.getClasseId())
                .build();
        chatRepository.save(chat);

        return mapToResponse(saved);
    }

    public List<BinomeResponse> findAll() {
        return binomeRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BinomeResponse findById(String id) {
        Binome binome = binomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Binome not found"));
        return mapToResponse(binome);
    }

    public List<BinomeResponse> findByClasseId(String classeId) {
        return binomeRepository.findByClasseId(classeId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<BinomeResponse> findByProfId(String profId) {
        return binomeRepository.findByProfId(profId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public BinomeResponse findByStudentId(String studentId) {
        Binome binome = binomeRepository.findAll().stream()
                .filter(b -> b.getStudent1Id().equals(studentId) || b.getStudent2Id().equals(studentId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Binome not found for student"));
        return mapToResponse(binome);
    }

    public List<BinomeResponse> findAllByStudentId(String studentId) {
        return binomeRepository.findAll().stream()
                .filter(b -> b.getStudent1Id().equals(studentId) || b.getStudent2Id().equals(studentId))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public void delete(String id) {
        Binome binome = binomeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Binome not found"));

        // Note: We don't update hadBinome flag anymore since students can have multiple binomes (one per class)
        // Check if students have other binomes before updating the flag
        List<Binome> allBinomes = binomeRepository.findAll();
        boolean student1HasOtherBinomes = allBinomes.stream()
                .anyMatch(b -> !b.getId().equals(id) &&
                              (b.getStudent1Id().equals(binome.getStudent1Id()) || 
                               b.getStudent2Id().equals(binome.getStudent1Id())));
        boolean student2HasOtherBinomes = allBinomes.stream()
                .anyMatch(b -> !b.getId().equals(id) &&
                              (b.getStudent1Id().equals(binome.getStudent2Id()) || 
                               b.getStudent2Id().equals(binome.getStudent2Id())));

        User student1 = userRepository.findById(binome.getStudent1Id()).orElse(null);
        User student2 = userRepository.findById(binome.getStudent2Id()).orElse(null);
        if (student1 != null && !student1HasOtherBinomes) {
            student1.setHadBinome(false);
            userRepository.save(student1);
        }
        if (student2 != null && !student2HasOtherBinomes) {
            student2.setHadBinome(false);
            userRepository.save(student2);
        }

        // Delete associated chat
        chatRepository.findByBinomeId(id).ifPresent(chatRepository::delete);

        binomeRepository.deleteById(id);
    }

    private BinomeResponse mapToResponse(Binome binome) {
        return BinomeResponse.builder()
                .id(binome.getId())
                .student1Id(binome.getStudent1Id())
                .student2Id(binome.getStudent2Id())
                .classeId(binome.getClasseId())
                .profId(binome.getProfId())
                .build();
    }
}

