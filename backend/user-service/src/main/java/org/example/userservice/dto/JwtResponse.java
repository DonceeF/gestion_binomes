package org.example.userservice.dto;

import lombok.Getter;

@Getter
public class JwtResponse {
    private String token;
    private UserResponse user;

    public JwtResponse(String token,  UserResponse user) {
        this.token = token;
        this.user = user;
    }

}
