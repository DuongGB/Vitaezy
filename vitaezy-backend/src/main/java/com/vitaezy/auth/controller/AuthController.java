package com.vitaezy.auth.controller;

import com.vitaezy.auth.config.UserPrincipal;
import com.vitaezy.auth.dto.UserDto;
import com.vitaezy.auth.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Controller for authentication and user related operations.
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    /**
     * Gets the currently authenticated user's profile.
     *
     * @param userPrincipal the authenticated user principal
     * @return UserDto containing user details
     */
    @GetMapping("/me")
    public ResponseEntity<UserDto> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        if (userPrincipal == null) {
            return ResponseEntity.status(401).build();
        }
        UserDto userDto = userService.getCurrentUser(userPrincipal.getId());
        return ResponseEntity.ok(userDto);
    }

    /**
     * Stateless logout endpoint.
     *
     * @return success response
     */
    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        // Since we are using stateless JWT, we just return 200 OK
        // The client is responsible for deleting the token
        return ResponseEntity.ok().build();
    }
}
