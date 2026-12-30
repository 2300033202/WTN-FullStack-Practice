package com.wipro.lab.day05.service;

import com.wipro.lab.day05.service.StudentRepo.StudentRecord;
import org.springframework.stereotype.Service;

import java.util.NoSuchElementException;

@Service
public class StudentService {
    private final StudentRepo repo;
    public StudentService(StudentRepo repo) { this.repo = repo; }

    public StudentRecord create(StudentRecord s) { return repo.save(s); }

    public StudentRecord getById(Long id) {
        return repo.findById(id).orElseThrow(() -> new NoSuchElementException("Student not found: " + id));
    }

    public void delete(Long id) {
        getById(id);
        repo.deleteById(id);
    }
}
