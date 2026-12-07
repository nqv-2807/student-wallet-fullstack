package com.studentwallet.service;

import com.studentwallet.dto.CategoryDTO;
import com.studentwallet.exception.BadRequestException;
import com.studentwallet.exception.ResourceNotFoundException;
import com.studentwallet.model.Category;
import com.studentwallet.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepository;

    // ===== DANH SÁCH =====
    @Transactional(readOnly = true)
    public List<CategoryDTO.Response> getAllActive() {
        return categoryRepository.findByIsActiveTrueOrderByDisplayOrderAsc()
                .stream().map(this::toResponse).toList();
    }

    /** Lọc theo applicableType: "THU", "CHI", hoặc null = tất cả */
    @Transactional(readOnly = true)
    public List<CategoryDTO.Response> getByType(String typeStr) {
        if (typeStr == null || typeStr.isBlank()) return getAllActive();
        Category.ApplicableType type = Category.ApplicableType.valueOf(typeStr.toUpperCase());
        // Trả về danh mục khớp type + BOTH
        return categoryRepository.findByIsActiveTrueOrderByDisplayOrderAsc()
                .stream()
                .filter(c -> c.getApplicableType() == type
                          || c.getApplicableType() == Category.ApplicableType.BOTH)
                .map(this::toResponse)
                .toList();
    }

    // ===== TẠO DANH MỤC (admin / custom) =====
    public CategoryDTO.Response create(CategoryDTO.CreateRequest req) {
        if (categoryRepository.existsByCode(req.getCode())) {
            throw new BadRequestException("Mã danh mục '" + req.getCode() + "' đã tồn tại");
        }
        Category c = Category.builder()
                .code(req.getCode().toUpperCase())
                .name(req.getName())
                .description(req.getDescription())
                .color(req.getColor() != null ? req.getColor() : "#6B7280")
                .icon(req.getIcon() != null ? req.getIcon() : "tag")
                .applicableType(req.getApplicableType())
                .displayOrder(req.getDisplayOrder() != null ? req.getDisplayOrder() : 99)
                .isSystem(false)
                .isActive(true)
                .build();
        return toResponse(categoryRepository.save(c));
    }

    // ===== SỬA DANH MỤC =====
    public CategoryDTO.Response update(Long id, CategoryDTO.UpdateRequest req) {
        Category c = findById(id);
        if (req.getName()          != null) c.setName(req.getName());
        if (req.getDescription()   != null) c.setDescription(req.getDescription());
        if (req.getColor()         != null) c.setColor(req.getColor());
        if (req.getIcon()          != null) c.setIcon(req.getIcon());
        if (req.getApplicableType()!= null) c.setApplicableType(req.getApplicableType());
        if (req.getDisplayOrder()  != null) c.setDisplayOrder(req.getDisplayOrder());
        if (req.getIsActive()      != null) c.setIsActive(req.getIsActive());
        return toResponse(categoryRepository.save(c));
    }

    // ===== XÓA (chỉ danh mục không phải system) =====
    public void delete(Long id) {
        Category c = findById(id);
        if (Boolean.TRUE.equals(c.getIsSystem())) {
            throw new BadRequestException("Không thể xóa danh mục hệ thống");
        }
        categoryRepository.delete(c);
    }

    // ===== HELPER =====
    public Category findById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục #" + id));
    }

    public CategoryDTO.Response toResponse(Category c) {
        String typeLabel = switch (c.getApplicableType()) {
            case THU  -> "Khoản Thu";
            case CHI  -> "Khoản Chi";
            case BOTH -> "Cả hai";
        };
        return CategoryDTO.Response.builder()
                .id(c.getId()).code(c.getCode()).name(c.getName())
                .description(c.getDescription()).color(c.getColor()).icon(c.getIcon())
                .applicableType(c.getApplicableType()).applicableTypeLabel(typeLabel)
                .isSystem(c.getIsSystem()).isActive(c.getIsActive())
                .displayOrder(c.getDisplayOrder())
                .build();
    }
}
