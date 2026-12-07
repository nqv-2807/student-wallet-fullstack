package com.studentwallet.controller;

import com.studentwallet.dto.ApiResponse;
import com.studentwallet.dto.CategoryDTO;
import com.studentwallet.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * GET  /api/categories              → danh mục đang active
 * GET  /api/categories?type=CHI    → lọc theo THU / CHI
 * POST /api/categories              → tạo danh mục tùy chỉnh
 * PUT  /api/categories/{id}         → cập nhật
 * DELETE /api/categories/{id}       → xóa (non-system only)
 */
@RestController
@RequestMapping("/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryDTO.Response>>> getAll(
            @RequestParam(required = false) String type) {
        return ResponseEntity.ok(ApiResponse.success(categoryService.getByType(type)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<CategoryDTO.Response>> create(
            @Valid @RequestBody CategoryDTO.CreateRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(categoryService.create(req), "Tạo danh mục thành công"));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryDTO.Response>> update(
            @PathVariable Long id,
            @Valid @RequestBody CategoryDTO.UpdateRequest req) {
        return ResponseEntity.ok(ApiResponse.success(categoryService.update(id, req), "Cập nhật danh mục thành công"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        categoryService.delete(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Xóa danh mục thành công"));
    }
}
