package com.studentwallet.repository;

import com.studentwallet.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    Optional<Category> findByCode(String code);
    boolean existsByCode(String code);

    /** Tất cả danh mục đang active, sắp xếp theo displayOrder */
    List<Category> findByIsActiveTrueOrderByDisplayOrderAsc();

    /** Lọc theo loại ứng dụng (THU / CHI / BOTH) */
    List<Category> findByApplicableTypeAndIsActiveTrueOrderByDisplayOrderAsc(
            Category.ApplicableType applicableType);
}
