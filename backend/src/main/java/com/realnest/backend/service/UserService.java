package com.realnest.backend.service;

import com.realnest.backend.model.User;
import java.util.List;

public interface UserService {

    User registerUser(User user);

    List<User> listUsers();

    User updateUser(Long id, String name, String role);

    void deleteUser(Long id);
}
