package com.wipro.lab.day05;

import com.wipro.lab.day05.service.StudentRepo;
import com.wipro.lab.day05.service.StudentRepo.StudentRecord;
import com.wipro.lab.day05.service.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.NoSuchElementException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock private StudentRepo repo;
    @InjectMocks private StudentService service;

    @Test
    void createStudent_returnsSaved() {
        StudentRecord rec = new StudentRecord(1L, "Karthik", "CSE", 90);
        when(repo.save(rec)).thenReturn(rec);
        assertEquals("Karthik", service.create(rec).name());
        verify(repo).save(rec);
    }

    @Test
    void getStudent_found() {
        StudentRecord rec = new StudentRecord(1L, "Karthik", "CSE", 90);
        when(repo.findById(1L)).thenReturn(Optional.of(rec));
        assertEquals(90, service.getById(1L).marks());
    }

    @Test
    void getStudent_notFoundThrows() {
        when(repo.findById(99L)).thenReturn(Optional.empty());
        assertThrows(NoSuchElementException.class, () -> service.getById(99L));
    }

    @Test
    void deleteStudent_callsDeleteById() {
        StudentRecord rec = new StudentRecord(1L, "Karthik", "CSE", 90);
        when(repo.findById(1L)).thenReturn(Optional.of(rec));
        service.delete(1L);
        verify(repo).deleteById(1L);
    }
}
