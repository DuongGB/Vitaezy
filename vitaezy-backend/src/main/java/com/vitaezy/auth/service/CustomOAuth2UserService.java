package com.vitaezy.auth.service;

import com.vitaezy.auth.config.AppProperties;
import com.vitaezy.auth.config.UserPrincipal;
import com.vitaezy.auth.entity.AuthProvider;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Custom service to handle OAuth2 user info and perform admin seeding.
 * When a new user registers via OAuth2 and their email is in the configured admin list,
 * they are automatically assigned the ADMIN role.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserService userService;
    private final AppProperties appProperties;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        try {
            return processOAuth2User(userRequest, oAuth2User);
        } catch (AuthenticationException ex) {
            throw ex;
        } catch (Exception ex) {
            // Throwing an instance of AuthenticationException will trigger the OAuth2AuthenticationFailureHandler
            throw new InternalAuthenticationServiceException(ex.getMessage(), ex.getCause());
        }
    }

    private OAuth2User processOAuth2User(OAuth2UserRequest userRequest, OAuth2User oAuth2User) {
        String registrationId = userRequest.getClientRegistration().getRegistrationId();
        AuthProvider authProvider = AuthProvider.valueOf(registrationId.toUpperCase());

        Map<String, Object> attributes = oAuth2User.getAttributes();
        String providerId;
        String name;
        String email;
        String avatarUrl;

        if (authProvider == AuthProvider.GOOGLE) {
            providerId = String.valueOf(attributes.get("sub"));
            name = (String) attributes.get("name");
            email = (String) attributes.get("email");
            avatarUrl = (String) attributes.get("picture");
        } else if (authProvider == AuthProvider.GITHUB) {
            providerId = String.valueOf(attributes.get("id"));
            name = (String) attributes.get("name");
            if (name == null) {
                name = (String) attributes.get("login");
            }
            email = (String) attributes.get("email");
            avatarUrl = (String) attributes.get("avatar_url");
        } else {
            throw new IllegalArgumentException("Sorry! Login with " + registrationId + " is not supported yet.");
        }

        Optional<User> userOptional = userService.findByProviderAndProviderId(authProvider, providerId);
        User user;
        if (userOptional.isPresent()) {
            user = userOptional.get();
            if (!user.getProvider().equals(authProvider)) {
                throw new IllegalArgumentException("Looks like you're signed up with " +
                        user.getProvider() + " account. Please use your " + user.getProvider() +
                        " account to login.");
            }
            user = userService.updateUser(user, name, avatarUrl);
            // Note: Do NOT override role for existing users — respect manual role changes
        } else {
            // Determine role for new user based on admin email config
            Role role = isAdminEmail(email) ? Role.ADMIN : Role.USER;
            user = userService.createUser(email, name, avatarUrl, authProvider, providerId, role);
            if (role == Role.ADMIN) {
                log.info("Auto-assigned ADMIN role to new user with email: {}", email);
            }
        }

        return UserPrincipal.create(user, attributes);
    }

    /**
     * Checks if the given email is in the configured admin emails list.
     *
     * @param email the email to check
     * @return true if the email should be assigned admin role
     */
    private boolean isAdminEmail(String email) {
        if (email == null || appProperties.admin() == null) {
            return false;
        }
        List<String> adminEmails = appProperties.admin().emails();
        if (adminEmails == null || adminEmails.isEmpty()) {
            return false;
        }
        return adminEmails.stream()
                .anyMatch(adminEmail -> adminEmail.equalsIgnoreCase(email));
    }
}
