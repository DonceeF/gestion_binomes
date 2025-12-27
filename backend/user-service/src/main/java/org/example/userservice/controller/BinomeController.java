package org.example.userservice.controller;

import org.example.userservice.dto.BinomeRequest;
import org.example.userservice.dto.BinomeResponse;
import org.example.userservice.service.BinomeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/binome")
public class BinomeController {
    private final BinomeService binomeService;

    public BinomeController(BinomeService binomeService) {
        this.binomeService = binomeService;
    }

    @PostMapping
    public BinomeResponse create(@RequestBody BinomeRequest dto) {
        return binomeService.create(dto);
    }

    @GetMapping
    public List<BinomeResponse> getAll() {
        return binomeService.findAll();
    }

    @GetMapping("/{id}")
    public BinomeResponse getById(@PathVariable String id) {
        return binomeService.findById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        binomeService.delete(id);
    }

    @GetMapping("/classe/{classeId}")
    public List<BinomeResponse> getByClasseId(@PathVariable String classeId) {
        return binomeService.findByClasseId(classeId);
    }

    @GetMapping("/prof/{profId}")
    public List<BinomeResponse> getByProfId(@PathVariable String profId) {
        return binomeService.findByProfId(profId);
    }

    @GetMapping("/student/{studentId}")
    public BinomeResponse getByStudentId(@PathVariable String studentId) {
        return binomeService.findByStudentId(studentId);
    }

    @GetMapping("/student/{studentId}/all")
    public List<BinomeResponse> getAllByStudentId(@PathVariable String studentId) {
        return binomeService.findAllByStudentId(studentId);
    }
}

