package com.example.user_service.controller;

import com.example.user_service.model.UserItem;
import com.example.user_service.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    @Autowired
    private UserService userService;

    @GetMapping
    public List<UserItem> getAllItems() {
        return userService.getAllItems();
    }

    @GetMapping("/{id}")
    public UserItem getItemById(@PathVariable String id) {
        return userService.getItemById(id);
    }

    @PostMapping
    public UserItem createItem(@RequestBody UserItem item) {
        return userService.createItem(item);
    }

    @DeleteMapping("/{id}")
    public void deleteItem(@PathVariable String id) {
        userService.deleteItem(id);

        //Item(id);
    }
}
