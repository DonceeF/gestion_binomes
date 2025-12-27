package org.example.userservice.service;

import org.example.userservice.dto.ClasseRequest;
import org.example.userservice.dto.ClasseResponse;
import org.example.userservice.model.Classe;
import org.example.userservice.model.User;
import org.example.userservice.repository.ClasseRepository;
import org.example.userservice.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClasseService {
    private final ClasseRepository classeRepository;
    private final UserRepository userRepository;

    public ClasseService(ClasseRepository classeRepository, UserRepository userRepository) {
        this.classeRepository = classeRepository;
        this.userRepository = userRepository;
    }

    public ClasseResponse create(ClasseRequest dto) {
        // Validate prof exists and is a PROF
        User prof = userRepository.findById(dto.getProfId())
                .orElseThrow(() -> new RuntimeException("Prof not found"));
        if (!"PROF".equals(prof.getRole())) {
            throw new RuntimeException("User is not a professor");
        }

        // Validate students exist and are STUDENTS
        if (dto.getStudentIds() != null) {
            for (String studentId : dto.getStudentIds()) {
                User student = userRepository.findById(studentId)
                        .orElseThrow(() -> new RuntimeException("Student not found: " + studentId));
                if (!"STUDENT".equals(student.getRole())) {
                    throw new RuntimeException("User is not a student: " + studentId);
                }
            }
        }

        Classe classe = Classe.builder()
                .nom(dto.getNom())
                .profId(dto.getProfId())
                .studentIds(dto.getStudentIds())
                .build();

        Classe saved = classeRepository.save(classe);

        // Update students' classeId
        if (dto.getStudentIds() != null) {
            for (String studentId : dto.getStudentIds()) {
                User student = userRepository.findById(studentId).orElseThrow();
                student.setClasseId(saved.getId());
                userRepository.save(student);
            }
        }

        return mapToResponse(saved);
    }

    public List<ClasseResponse> findAll() {
        return classeRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ClasseResponse findById(String id) {
        Classe classe = classeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Classe not found"));
        return mapToResponse(classe);
    }

    public ClasseResponse update(String id, ClasseRequest dto) {
        Classe classe = classeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Classe not found"));

        if (dto.getProfId() != null) {
            User prof = userRepository.findById(dto.getProfId())
                    .orElseThrow(() -> new RuntimeException("Prof not found"));
            if (!"PROF".equals(prof.getRole())) {
                throw new RuntimeException("User is not a professor");
            }
            classe.setProfId(dto.getProfId());
        }

        if (dto.getNom() != null) {
            classe.setNom(dto.getNom());
        }

        if (dto.getStudentIds() != null) {
            // Remove old classeId from students
            if (classe.getStudentIds() != null) {
                for (String oldStudentId : classe.getStudentIds()) {
                    User oldStudent = userRepository.findById(oldStudentId).orElse(null);
                    if (oldStudent != null) {
                        oldStudent.setClasseId(null);
                        userRepository.save(oldStudent);
                    }
                }
            }

            // Validate and add new students
            for (String studentId : dto.getStudentIds()) {
                User student = userRepository.findById(studentId)
                        .orElseThrow(() -> new RuntimeException("Student not found: " + studentId));
                if (!"STUDENT".equals(student.getRole())) {
                    throw new RuntimeException("User is not a student: " + studentId);
                }
            }
            classe.setStudentIds(dto.getStudentIds());

            // Update students' classeId
            for (String studentId : dto.getStudentIds()) {
                User student = userRepository.findById(studentId).orElseThrow();
                student.setClasseId(id);
                userRepository.save(student);
            }
        }

        return mapToResponse(classeRepository.save(classe));
    }

    public void delete(String id) {
        Classe classe = classeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Classe not found"));

        // Remove classeId from students
        if (classe.getStudentIds() != null) {
            for (String studentId : classe.getStudentIds()) {
                User student = userRepository.findById(studentId).orElse(null);
                if (student != null) {
                    student.setClasseId(null);
                    userRepository.save(student);
                }
            }
        }

        classeRepository.deleteById(id);
    }

    public List<ClasseResponse> findByProfId(String profId) {
        return classeRepository.findByProfId(profId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ClasseResponse> findByStudentId(String studentId) {
        return classeRepository.findByStudentIdsContaining(studentId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private ClasseResponse mapToResponse(Classe classe) {
        return ClasseResponse.builder()
                .id(classe.getId())
                .nom(classe.getNom())
                .profId(classe.getProfId())
                .studentIds(classe.getStudentIds())
                .build();
    }
}

