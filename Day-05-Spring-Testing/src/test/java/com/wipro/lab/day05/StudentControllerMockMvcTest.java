package com.wipro.lab.day05;

import com.wipro.lab.day05.controller.StudentController;
import com.wipro.lab.day05.service.StudentRepo.StudentRecord;
import com.wipro.lab.day05.service.StudentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(StudentController.class)
class StudentControllerMockMvcTest {

    @Autowired private MockMvc mockMvc;
    @MockitoBean private StudentService service;

    @Test
    void getStudentById_returnsJson() throws Exception {
        when(service.getById(1L)).thenReturn(new StudentRecord(1L, "Karthik", "CSE", 90));
        mockMvc.perform(get("/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Karthik"))
                .andExpect(jsonPath("$.marks").value(90));
    }
}
