package org.example.userservice.controller;

import org.example.userservice.dto.ClasseRequest;
import org.example.userservice.dto.ClasseResponse;
import org.example.userservice.service.ClasseService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classe")
public class ClasseController {
    private final ClasseService classeService;

    public ClasseController(ClasseService classeService) {
        this.classeService = classeService;
    }

    @PostMapping
    public ClasseResponse create(@RequestBody ClasseRequest dto) {
        return classeService.create(dto);
    }

    @GetMapping
    public List<ClasseResponse> getAll() {
        return classeService.findAll();
    }

    @GetMapping("/{id}")
    public ClasseResponse getById(@PathVariable String id) {
        return classeService.findById(id);
    }

    @PutMapping("/{id}")
    public ClasseResponse update(@PathVariable String id, @RequestBody ClasseRequest dto) {
        return classeService.update(id, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        classeService.delete(id);
    }

    @GetMapping("/prof/{profId}")
    public List<ClasseResponse> getByProfId(@PathVariable String profId) {
        return classeService.findByProfId(profId);
    }

    @GetMapping("/student/{studentId}")
    public List<ClasseResponse> getByStudentId(@PathVariable String studentId) {
        return classeService.findByStudentId(studentId);
    }
}

