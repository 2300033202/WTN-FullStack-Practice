package com.wipro.lab.day05.service;

import java.util.*;

public interface StudentRepo {
    StudentRecord save(StudentRecord s);
    Optional<StudentRecord> findById(Long id);
    void deleteById(Long id);

    record StudentRecord(Long id, String name, String department, int marks) {}
}
