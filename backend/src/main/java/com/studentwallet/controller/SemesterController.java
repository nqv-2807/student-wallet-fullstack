package com.studentwallet.controller;

import com.studentwallet.dto.ApiResponse;
import com.studentwallet.dto.SemesterDTO;
import com.studentwallet.service.SemesterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * GET    /api/semesters          → tất cả học kỳ
 * GET    /api/semesters/current  → học kỳ đang active
 * POST   /api/semesters          → tạo học kỳ mới
 * PUT    /api/semesters/{id}     → cập nhật
 * DELETE /api/semesters/{id}     → xóa (không phải current)
 */
@RestController
@RequestMapping("/semesters")
@RequiredArgsConstructor
public class SemesterController {

    private final SemesterService semesterService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<SemesterDTO.Response>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(semesterService.getAll()));
    }

    @GetMapping("/current")
    public ResponseEntity<ApiResponse<SemesterDTO.Response>> getCurrent() {
        return ResponseEntity.ok(ApiResponse.success(semesterService.getCurrent()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<SemesterDTO.Response>> create(
            @Valid @RequestBody SemesterDTO.CreateRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(semesterService.create(req), "Tạo học kỳ thành công"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<SemesterDTO.Response>> update(
            @PathVariable Long id,
            @Valid @RequestBody SemesterDTO.UpdateRequest req) {
        return ResponseEntity.ok(ApiResponse.success(semesterService.update(id, req), "Cập nhật học kỳ thành công"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        semesterService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Xóa học kỳ thành công"));
    }
}
