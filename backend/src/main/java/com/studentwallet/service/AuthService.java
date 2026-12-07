package com.studentwallet.service;

import com.studentwallet.dto.AuthDTO;
import com.studentwallet.exception.BadRequestException;
import com.studentwallet.model.Student;
import com.studentwallet.repository.StudentRepository;
import com.studentwallet.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class AuthService {

    private final StudentRepository     studentRepository;
    private final PasswordEncoder       passwordEncoder;
    private final JwtTokenProvider      jwtTokenProvider;
    private final AuthenticationManager authenticationManager;

    // ── Đăng nhập ───────────────────────────────────────────────────────
    public AuthDTO.LoginResponse login(AuthDTO.LoginRequest req) {
        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(req.getMssv(), req.getPassword()));
            Student student = (Student) auth.getPrincipal();
            String token = jwtTokenProvider.generateToken(student);
            log.info("Đăng nhập thành công: {}", student.getMssv());
            return toLoginResponse(student, token);
        } catch (BadCredentialsException e) {
            throw new BadRequestException("MSSV hoặc mật khẩu không đúng");
        }
    }

    // ── Xem hồ sơ ───────────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public AuthDTO.LoginResponse getProfile(Student student) {
        return toLoginResponse(student, null);
    }

    // ── Cập nhật hồ sơ ──────────────────────────────────────────────────
    public AuthDTO.LoginResponse updateProfile(Student student, AuthDTO.UpdateProfileRequest req) {
        if (req.getFullName() != null) student.setFullName(req.getFullName());
        if (req.getEmail() != null) {
            if (!req.getEmail().equalsIgnoreCase(student.getEmail())
                    && studentRepository.existsByEmail(req.getEmail())) {
                throw new BadRequestException("Email đã được sử dụng bởi tài khoản khác");
            }
            student.setEmail(req.getEmail());
        }
        if (req.getAvatarIndex()          != null) student.setAvatarIndex(req.getAvatarIndex());
        if (req.getEmailReportEnabled()   != null) student.setEmailReportEnabled(req.getEmailReportEnabled());
        if (req.getBudgetAlertThreshold() != null) student.setBudgetAlertThreshold(req.getBudgetAlertThreshold());
        if (req.getCurrentSemesterId()    != null) student.setCurrentSemesterId(req.getCurrentSemesterId());

        studentRepository.save(student);
        log.info("Cập nhật hồ sơ: {}", student.getMssv());
        return toLoginResponse(student, null);
    }

    // ── Đổi mật khẩu ────────────────────────────────────────────────────
    public void changePassword(Student student, AuthDTO.ChangePasswordRequest req) {
        if (!passwordEncoder.matches(req.getCurrentPassword(), student.getPasswordHash())) {
            throw new BadRequestException("Mật khẩu hiện tại không đúng");
        }
        if (!req.getNewPassword().equals(req.getConfirmPassword())) {
            throw new BadRequestException("Mật khẩu mới và xác nhận không khớp");
        }
        student.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        studentRepository.save(student);
        log.info("Đổi mật khẩu: {}", student.getMssv());
    }

    // ── Mapper ──────────────────────────────────────────────────────────
    private AuthDTO.LoginResponse toLoginResponse(Student s, String token) {
        return AuthDTO.LoginResponse.builder()
                .token(token)
                .mssv(s.getMssv())
                .fullName(s.getFullName())
                .email(s.getEmail())
                .faculty(s.getFaculty())
                .avatarIndex(s.getAvatarIndex())
                .currentSemesterId(s.getCurrentSemesterId())
                .build();
    }
}
