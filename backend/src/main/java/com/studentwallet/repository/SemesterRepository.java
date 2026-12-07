package com.studentwallet.repository;

import com.studentwallet.model.Semester;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SemesterRepository extends JpaRepository<Semester, Long> {

    Optional<Semester> findByIsCurrent(Boolean isCurrent);

    boolean existsByName(String name);

    List<Semester> findAllByOrderByStartDateDesc();

    /** Tìm học kỳ đứng trước (để so sánh % thay đổi) */
    @Query("""
        SELECT s FROM Semester s
        WHERE s.id != :currentId
          AND (s.academicYear < :academicYear
               OR (s.academicYear = :academicYear AND s.semesterNumber < :semNum))
        ORDER BY s.academicYear DESC, s.semesterNumber DESC
        """)
    List<Semester> findPreviousSemester(
            @Param("currentId")    Long currentId,
            @Param("academicYear") String academicYear,
            @Param("semNum")       Integer semNum,
            org.springframework.data.domain.Pageable p);

    /** Reset tất cả isCurrent về false trước khi set học kỳ mới */
    @Modifying
    @Query("UPDATE Semester s SET s.isCurrent = false WHERE s.isCurrent = true")
    void clearCurrentSemester();
}
