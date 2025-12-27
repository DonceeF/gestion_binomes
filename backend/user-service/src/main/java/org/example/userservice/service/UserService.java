package org.example.userservice.service;

import org.example.userservice.dto.UserRequest;
import org.example.userservice.dto.UserResponse;
import org.example.userservice.model.User;
import org.example.userservice.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /* CREATE */
    public UserResponse create(UserRequest dto) {
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        mapToEntity(dto, user);
        // Store password in plain text (no encryption)
        user.setPassword(dto.getPassword() != null ? dto.getPassword() : "");

        return mapToResponse(userRepository.save(user));
    }

    /* READ ALL */
    public List<UserResponse> findAll() {
        return userRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /* READ BY ID */
    public UserResponse findById(String id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return mapToResponse(user);
    }

    /* UPDATE */
    public UserResponse update(String id, UserRequest dto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        mapToEntity(dto, user);

        // Store password in plain text (no encryption)
        if (dto.getPassword() != null && !dto.getPassword().isBlank()) {
            user.setPassword(dto.getPassword());
        }

        return mapToResponse(userRepository.save(user));
    }

    /* DELETE */
    public void delete(String id) {
        userRepository.deleteById(id);
    }

    /* GET STUDENTS WITHOUT BINOME */
    public List<UserResponse> findStudentsWithoutBinome(String classeId) {
        if (classeId != null && !classeId.isEmpty()) {
            return userRepository.findByRoleAndClasseId("STUDENT", classeId)
                    .stream()
                    .filter(user -> !user.isHadBinome())
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        } else {
            return userRepository.findByRoleAndHadBinome("STUDENT", false)
                    .stream()
                    .map(this::mapToResponse)
                    .collect(Collectors.toList());
        }
    }

    /* GET STUDENTS BY CLASSE */
    public List<UserResponse> findStudentsByClasse(String classeId) {
        return userRepository.findByRoleAndClasseId("STUDENT", classeId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /* ---------------- MAPPERS ---------------- */

    private void mapToEntity(UserRequest dto, User user) {
        user.setNom(dto.getNom());
        user.setPrenom(dto.getPrenom());
        user.setEmail(dto.getEmail());
        user.setRole(dto.getRole());
        user.setActive(dto.isActive());
        user.setHadBinome(dto.isHadBinome());
        user.setClasseId(dto.getClasseId());
    }

    private UserResponse mapToResponse(User user) {
        UserResponse dto = new UserResponse();
        dto.setId(user.getId());
        dto.setNom(user.getNom());
        dto.setPrenom(user.getPrenom());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setActive(user.isActive());
        dto.setHadBinome(user.isHadBinome());
        dto.setClasseId(user.getClasseId());
        return dto;
    }
}
