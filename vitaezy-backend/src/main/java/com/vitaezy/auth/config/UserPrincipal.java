package com.vitaezy.auth.config;

import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.OidcUserInfo;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.user.OAuth2User;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Custom UserDetails, OAuth2User and OidcUser implementation.
 * Maps the user's {@link Role} to Spring Security {@link GrantedAuthority} instances.
 * Admins receive both ROLE_ADMIN and ROLE_USER authorities to ensure they can
 * access all user-level endpoints as well.
 */
public class UserPrincipal implements OAuth2User, UserDetails, OidcUser {
    private final UUID id;
    private final String email;
    private final String password;
    private final boolean enabled;
    private final Collection<? extends GrantedAuthority> authorities;
    private Map<String, Object> attributes;
    private OidcIdToken idToken;
    private OidcUserInfo userInfo;

    public UserPrincipal(UUID id, String email, String password, boolean enabled,
                         Collection<? extends GrantedAuthority> authorities) {
        this.id = id;
        this.email = email;
        this.password = password;
        this.enabled = enabled;
        this.authorities = authorities;
    }

    /**
     * Creates a UserPrincipal from a User entity, mapping the user's role
     * to the appropriate Spring Security authorities.
     *
     * @param user the User entity
     * @return the UserPrincipal with role-based authorities
     */
    public static UserPrincipal create(User user) {
        List<GrantedAuthority> authorities = buildAuthorities(user.getRole());

        return new UserPrincipal(
                user.getId(),
                user.getEmail(),
                null,
                user.isEnabled(),
                authorities
        );
    }

    /**
     * Creates a UserPrincipal from a User entity and OAuth2 attributes.
     *
     * @param user       the User entity
     * @param attributes the OAuth2 attributes
     * @return the UserPrincipal with role-based authorities and OAuth2 attributes
     */
    public static UserPrincipal create(User user, Map<String, Object> attributes) {
        UserPrincipal userPrincipal = create(user);
        userPrincipal.setAttributes(attributes);
        return userPrincipal;
    }

    /**
     * Creates a UserPrincipal from JWT token claims (used by JwtAuthenticationFilter).
     *
     * @param id      the user ID
     * @param email   the user email
     * @param role    the user role
     * @param enabled whether the user account is enabled
     * @return the UserPrincipal
     */
    public static UserPrincipal create(UUID id, String email, Role role, boolean enabled) {
        List<GrantedAuthority> authorities = buildAuthorities(role);
        return new UserPrincipal(id, email, null, enabled, authorities);
    }

    /**
     * Builds authorities list based on role.
     * ADMIN gets both ROLE_ADMIN and ROLE_USER to access all user-level endpoints.
     */
    private static List<GrantedAuthority> buildAuthorities(Role role) {
        List<GrantedAuthority> authorities = new ArrayList<>();
        authorities.add(new SimpleGrantedAuthority("ROLE_USER"));
        if (role == Role.ADMIN) {
            authorities.add(new SimpleGrantedAuthority("ROLE_ADMIN"));
        }
        return authorities;
    }

    public UUID getId() {
        return id;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }

    @Override
    public Map<String, Object> getAttributes() {
        return attributes;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getName() {
        return String.valueOf(id);
    }

    public void setAttributes(Map<String, Object> attributes) {
        this.attributes = attributes;
    }

    @Override
    public Map<String, Object> getClaims() {
        return attributes != null ? attributes : Map.of();
    }

    @Override
    public OidcUserInfo getUserInfo() {
        return userInfo;
    }

    @Override
    public OidcIdToken getIdToken() {
        return idToken;
    }

    public void setOidcDetails(OidcIdToken idToken, OidcUserInfo userInfo) {
        this.idToken = idToken;
        this.userInfo = userInfo;
    }
}
