package com.studentwallet.service;

import com.studentwallet.dto.SemesterDTO;
import com.studentwallet.exception.BadRequestException;
import com.studentwallet.exception.ResourceNotFoundException;
import com.studentwallet.model.Semester;
import com.studentwallet.repository.SemesterRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class SemesterService {

    private final SemesterRepository semesterRepository;

    // ===== DANH SÁCH =====
    @Transactional(readOnly = true)
    public List<SemesterDTO.Response> getAll() {
        return semesterRepository.findAllByOrderByStartDateDesc()
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public SemesterDTO.Response getCurrent() {
        Semester s = semesterRepository.findByIsCurrent(true)
                .orElseThrow(() -> new ResourceNotFoundException("Chưa có học kỳ hiện tại"));
        return toResponse(s);
    }

    // ===== TẠO HỌC KỲ =====
    public SemesterDTO.Response create(SemesterDTO.CreateRequest req) {
        if (semesterRepository.existsByName(req.getName())) {
            throw new BadRequestException("Học kỳ '" + req.getName() + "' đã tồn tại");
        }
        if (Boolean.TRUE.equals(req.getIsCurrent())) {
            semesterRepository.clearCurrentSemester();
        }
        Semester s = Semester.builder()
                .name(req.getName())
                .shortName(req.getShortName())
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .academicYear(req.getAcademicYear())
                .semesterNumber(req.getSemesterNumber())
                .isCurrent(Boolean.TRUE.equals(req.getIsCurrent()))
                .build();
        return toResponse(semesterRepository.save(s));
    }

    // ===== SỬA HỌC KỲ =====
    public SemesterDTO.Response update(Long id, SemesterDTO.UpdateRequest req) {
        Semester s = findById(id);
        if (req.getName() != null) {
            if (!req.getName().equals(s.getName()) && semesterRepository.existsByName(req.getName())) {
                throw new BadRequestException("Tên học kỳ đã tồn tại");
            }
            s.setName(req.getName());
        }
        if (req.getShortName()      != null) s.setShortName(req.getShortName());
        if (req.getStartDate()      != null) s.setStartDate(req.getStartDate());
        if (req.getEndDate()        != null) s.setEndDate(req.getEndDate());
        if (req.getAcademicYear()   != null) s.setAcademicYear(req.getAcademicYear());
        if (req.getSemesterNumber() != null) s.setSemesterNumber(req.getSemesterNumber());
        if (Boolean.TRUE.equals(req.getIsCurrent())) {
            semesterRepository.clearCurrentSemester();
            s.setIsCurrent(true);
        }
        return toResponse(semesterRepository.save(s));
    }

    // ===== XÓA HỌC KỲ =====
    public void delete(Long id) {
        Semester s = findById(id);
        if (Boolean.TRUE.equals(s.getIsCurrent())) {
            throw new BadRequestException("Không thể xóa học kỳ hiện tại");
        }
        semesterRepository.delete(s);
    }

    // ===== HELPERS =====
    public Semester findById(Long id) {
        return semesterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy học kỳ #" + id));
    }

    /** Lấy học kỳ liền trước (để tính % thay đổi) */
    public Semester findPrevious(Semester current) {
        List<Semester> prev = semesterRepository.findPreviousSemester(
                current.getId(), current.getAcademicYear(),
                current.getSemesterNumber(), PageRequest.of(0, 1));
        return prev.isEmpty() ? null : prev.get(0);
    }

    public SemesterDTO.Response toResponse(Semester s) {
        return SemesterDTO.Response.builder()
                .id(s.getId()).name(s.getName()).shortName(s.getShortName())
                .startDate(s.getStartDate()).endDate(s.getEndDate())
                .academicYear(s.getAcademicYear())
                .semesterNumber(s.getSemesterNumber())
                .isCurrent(s.getIsCurrent())
                .build();
    }
}
