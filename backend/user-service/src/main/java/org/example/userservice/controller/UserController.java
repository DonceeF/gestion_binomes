package org.example.userservice.controller;

import org.example.userservice.dto.UserRequest;
import org.example.userservice.dto.UserResponse;
import org.example.userservice.service.UserService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /* CREATE */
    @PostMapping
    public UserResponse create(@RequestBody UserRequest dto) {
        return userService.create(dto);
    }

    /* READ ALL */
    @GetMapping
    public List<UserResponse> getAll() {
        return userService.findAll();
    }

    /* READ BY ID */
    @GetMapping("/{id}")
    public UserResponse getById(@PathVariable String id) {
        return userService.findById(id);
    }

    /* UPDATE */
    @PutMapping("/{id}")
    public UserResponse update(@PathVariable String id,
                               @RequestBody UserRequest dto) {
        return userService.update(id, dto);
    }

    /* DELETE */
    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        userService.delete(id);
    }

    /* GET STUDENTS WITHOUT BINOME */
    @GetMapping("/students/without-binome")
    public List<UserResponse> getStudentsWithoutBinome(@RequestParam(required = false) String classeId) {
        return userService.findStudentsWithoutBinome(classeId);
    }

    /* GET STUDENTS BY CLASSE */
    @GetMapping("/students/classe/{classeId}")
    public List<UserResponse> getStudentsByClasse(@PathVariable String classeId) {
        return userService.findStudentsByClasse(classeId);
    }
}
