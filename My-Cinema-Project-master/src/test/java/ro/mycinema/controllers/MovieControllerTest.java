package ro.mycinema.controllers;

import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import ro.mycinema.dtos.MovieDto;
import ro.mycinema.entities.Movie;
import ro.mycinema.services.impl.MovieServiceImpl;

import java.net.URISyntaxException;

public class MovieControllerTest {

    @Mock
    private MovieServiceImpl movieService;

    @Mock
    private ModelMapper modelMapper;

    @InjectMocks
    private MovieController movieController;

    private Movie movie = new Movie();
    private MovieDto movieDto = new MovieDto();

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.initMocks(this);

        movie = new Movie();
        movie.setId(1L);
        movie.setDescription("This is a movie");
        movie.setDurationMinutes(120);
        movie.setTitle("Movie Title");

        movieDto = new MovieDto();
        movieDto.setId(1L);
        movieDto.setDescription("This is a movie");
        movieDto.setDurationMinutes(120);
        movieDto.setTitle("Movie Title");
    }

    @Test
    public void shouldReturnResponseEntityForSave() throws URISyntaxException {
        // arrange
        Mockito.when(movieService.saveMovie(movie)).thenReturn(movie);
        Mockito.when(modelMapper.map(movieDto, Movie.class)).thenReturn(movie);
        // act
        ResponseEntity<Movie> movieResponseEntity = movieController.saveMovie(movieDto);
        // assert
        Assertions.assertThat(movieResponseEntity).isNotNull();
        Assertions.assertThat(movieResponseEntity.getBody()).isEqualToComparingFieldByFieldRecursively(movie);
        Assertions.assertThat(movieResponseEntity.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        Assertions.assertThat(movieResponseEntity.getHeaders().getLocation().toString()).isEqualTo("/api/movies/" + movie.getId());
    }

    @AfterEach
    public void tearDown() {
        movie = null;
        movieDto = null;
    }

}
