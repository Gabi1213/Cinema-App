package ro.mycinema.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;
import ro.mycinema.dtos.CinemaDto;
import ro.mycinema.entities.Cinema;
import ro.mycinema.security.JwtAuthenticationFilter;
import ro.mycinema.services.CinemaService;

import static org.mockito.Mockito.when;

@WebMvcTest(CinemaController.class)
@AutoConfigureMockMvc(addFilters = false)   // 👈 dezactivează filtrele de security în test
class CinemaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private CinemaService cinemaService;

    @MockBean
    private ModelMapper modelMapper;

    // 👇 Mock-uim JwtAuthenticationFilter ca să nu ceară JwtUtil real
    @MockBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Test
    void shouldReturnCinemaById() throws Exception {
        Cinema cinema = new Cinema();
        cinema.setId(1L);
        cinema.setName("Cinema City");

        CinemaDto cinemaDto = new CinemaDto();
        cinemaDto.setId(1L);
        cinemaDto.setName("Cinema City");

        when(cinemaService.getCinemaById(1L)).thenReturn(cinema);
        when(modelMapper.map(cinema, CinemaDto.class)).thenReturn(cinemaDto);

        mockMvc.perform(get("/api/cinemas/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1L))
                .andExpect(jsonPath("$.name").value("Cinema City"));
    }
}
