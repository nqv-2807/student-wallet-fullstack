package com.studentwallet.controller;

import com.studentwallet.dto.ApiResponse;
import com.studentwallet.dto.AuthDTO;
import com.studentwallet.model.Student;
import com.studentwallet.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller cho xác thực & hồ sơ sinh viên
 * Base path: /api/auth, /api/students
 */
@RestController
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    // ===== POST /api/auth/login =====
    @PostMapping("/auth/login")
    public ResponseEntity<ApiResponse<AuthDTO.LoginResponse>> login(
            @Valid @RequestBody AuthDTO.LoginRequest req) {

        AuthDTO.LoginResponse response = authService.login(req);
        return ResponseEntity.ok(ApiResponse.success(response, "Đăng nhập thành công"));
    }

    // ===== GET /api/students/me =====
    @GetMapping("/students/me")
    public ResponseEntity<ApiResponse<AuthDTO.LoginResponse>> getProfile(
            @AuthenticationPrincipal Student student) {

        AuthDTO.LoginResponse profile = authService.getProfile(student);
        return ResponseEntity.ok(ApiResponse.success(profile));
    }

    // ===== PUT /api/students/me =====
    @PutMapping("/students/me")
    public ResponseEntity<ApiResponse<AuthDTO.LoginResponse>> updateProfile(
            @AuthenticationPrincipal Student student,
            @Valid @RequestBody AuthDTO.UpdateProfileRequest req) {

        AuthDTO.LoginResponse updated = authService.updateProfile(student, req);
        return ResponseEntity.ok(ApiResponse.success(updated, "Cập nhật hồ sơ thành công"));
    }

    // ===== PUT /api/students/me/password =====
    @PutMapping("/students/me/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal Student student,
            @Valid @RequestBody AuthDTO.ChangePasswordRequest req) {

        authService.changePassword(student, req);
        return ResponseEntity.ok(ApiResponse.success(null, "Đổi mật khẩu thành công"));
    }
}
