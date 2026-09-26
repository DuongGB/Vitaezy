package com.vitaezy.auth.repository;

import com.vitaezy.auth.entity.AuthProvider;
import com.vitaezy.auth.entity.Role;
import com.vitaezy.auth.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    Optional<User> findByProviderAndProviderId(AuthProvider provider, String providerId);

    @Query("""
            SELECT u FROM User u
            WHERE u.email = :identifier OR u.providerId = :identifier
            """)
    Optional<User> findByEmailOrProviderId(@Param("identifier") String identifier);

    boolean existsByEmail(String email);

    /**
     * Searches users by name or email (case-insensitive) with pagination.
     * Used by admin user management.
     *
     * @param name     the name search term
     * @param email    the email search term
     * @param pageable pagination parameters
     * @return page of matching users
     */
    Page<User> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
            String name, String email, Pageable pageable);

    /**
     * Finds all users filtered by role with pagination.
     *
     * @param role     the role to filter by
     * @param pageable pagination parameters
     * @return page of users with the specified role
     */
    Page<User> findByRole(Role role, Pageable pageable);

    /**
     * Counts users by role.
     *
     * @param role the role to count
     * @return count of users with the specified role
     */
    long countByRole(Role role);

    /**
     * Counts users by enabled status.
     *
     * @param enabled the enabled status
     * @return count of users with the specified status
     */
    long countByEnabled(boolean enabled);

    /**
     * Searches users by keyword (name or email) with optional role filter.
     * Uses a custom JPQL query for more flexible filtering.
     *
     * @param keyword  search keyword for name or email
     * @param role     optional role filter (null to skip)
     * @param pageable pagination parameters
     * @return page of matching users
     */
    @Query("""
            SELECT u FROM User u
            WHERE (:keyword IS NULL OR :keyword = ''
                   OR LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')))
            AND (:role IS NULL OR u.role = :role)
            AND (:enabled IS NULL OR u.enabled = :enabled)
            """)
    Page<User> searchUsers(@Param("keyword") String keyword,
                           @Param("role") Role role,
                           @Param("enabled") Boolean enabled,
                           Pageable pageable);
}
