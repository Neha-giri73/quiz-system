package com.quizapp.user.repository;

import com.quizapp.user.entity.UserEntity;
import com.quizapp.user.entity.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<UserEntity, Long> {
    Optional<UserEntity> findByUsername(String username);
    Optional<UserEntity> findByEmail(String email);
    Page<UserEntity> findAll(Pageable pageable);
    List<UserEntity> findByRole(UserRole role);
    long countByRole(UserRole role);
    List<UserEntity> findTop5ByOrderByCreatedAtDesc();

    @Query("SELECT u FROM UserEntity u WHERE (:role IS NULL OR u.role = :role) AND (:active IS NULL OR u.isActive = :active)")
    Page<UserEntity> findWithFilters(@Param("role") UserRole role, @Param("active") Boolean active, Pageable pageable);
}
