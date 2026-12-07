package com.studentwallet.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;

@Entity
@Table(name = "students")
@EntityListeners(AuditingEntityListener.class)
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Student implements UserDetails {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(name = "mssv", unique = true, nullable = false, length = 20)
    private String mssv;

    @NotBlank
    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    @Email @NotBlank
    @Column(name = "email", unique = true, nullable = false, length = 150)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "faculty", length = 100)
    private String faculty;

    @Column(name = "avatar_index")
    private Integer avatarIndex = 0;

    @Column(name = "email_report_enabled")
    private Boolean emailReportEnabled = true;

    @Column(name = "budget_alert_threshold")
    private Integer budgetAlertThreshold = 90;

    /** FK → semesters.id  (học kỳ hiện tại của sinh viên, dữ liệu động) */
    @Column(name = "current_semester_id")
    private Long currentSemesterId;

    @Column(name = "two_fa_enabled")
    private Boolean twoFaEnabled = false;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // ── Spring Security UserDetails ──────────────────────────────────────
    @Override public String getUsername()   { return mssv; }
    @Override public String getPassword()   { return passwordHash; }
    @Override public Collection<? extends GrantedAuthority> getAuthorities() { return List.of(); }
    @Override public boolean isAccountNonExpired()   { return true; }
    @Override public boolean isAccountNonLocked()    { return true; }
    @Override public boolean isCredentialsNonExpired(){ return true; }
    @Override public boolean isEnabled()             { return true; }
}
