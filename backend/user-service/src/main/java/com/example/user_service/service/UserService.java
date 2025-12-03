package com.example.user_service.service;

import com.example.user_service.model.UserItem;
import com.example.user_service.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;

    public List<UserItem> getAllItems() {
        return userRepository.findAll();
    }

    public UserItem getItemById(String id) {
        return userRepository.findById(id).orElse(null);
    }

    public UserItem createItem(UserItem item) {
        return userRepository.save(item);
    }

    public void deleteItem(String id) {
        userRepository.deleteById(id);
    }
}
