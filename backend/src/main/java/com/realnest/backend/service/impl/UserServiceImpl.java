package com.realnest.backend.service.impl;

import com.realnest.backend.model.User;
import com.realnest.backend.repository.UserRepository;
import com.realnest.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public User registerUser(User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new IllegalStateException("Email already in use");
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    @Override
    public List<User> listUsers() {
        return userRepository.findAll();
    }

    @Override
    public User updateUser(Long id, String name, String role) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        if (name != null && !name.isBlank()) u.setName(name);
        if (role != null && !role.isBlank()) u.setRole(role);
        return userRepository.save(u);
    }

    @Override
    public void deleteUser(Long id) {
        User u = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        userRepository.delete(u);
    }
}
