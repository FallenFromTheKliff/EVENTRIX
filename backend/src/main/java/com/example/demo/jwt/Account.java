package com.example.demo.jwt;

import com.example.demo.model.User;
import lombok.Getter;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;

@Getter
public class Account extends org.springframework.security.core.userdetails.User {
    private final int tokenVersion;

    public Account(User user) {
        super(user.getEmail(), user.getPassword(), List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole())));
        this.tokenVersion = user.getTokenVersion();
    }
}