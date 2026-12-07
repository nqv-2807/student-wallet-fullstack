package com.studentwallet.repository;

import com.studentwallet.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByMssv(String mssv);
    Optional<Student> findByEmail(String email);
    boolean existsByMssv(String mssv);
    boolean existsByEmail(String email);
}
