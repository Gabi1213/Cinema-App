package ro.mycinema.services;

import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
import ro.mycinema.entities.Movie;
import ro.mycinema.exceptions.NotFoundException;
import ro.mycinema.repositories.MovieRepository;
import ro.mycinema.services.impl.MovieServiceImpl;

import java.util.Optional;

class MovieServiceTest {

    @Mock
    private MovieRepository movieRepository;

    @InjectMocks
    private MovieServiceImpl movieService;

    private Movie movie;
    private AutoCloseable mocks;

    @BeforeEach
    void setUp() {
        mocks = MockitoAnnotations.openMocks(this);

        movie = new Movie();
        movie.setId(1L);
        movie.setTitle("Test Movie");
    }

    @Test
    void shouldReturnMovieById() throws NotFoundException {
        // arrange
        Mockito.when(movieRepository.findById(1L))
                .thenReturn(Optional.of(movie));

        // act
        Movie result = movieService.getMovieById(1L);

        // assert
        Assertions.assertThat(result).isNotNull();
        Assertions.assertThat(result.getId()).isEqualTo(1L);
    }

    @Test
    void shouldThrowNotFoundExceptionWhenMovieById() {
        // arrange
        Mockito.when(movieRepository.findById(0L))
                .thenReturn(Optional.empty());

        // assert
        Assertions.assertThatThrownBy(() ->
                movieService.getMovieById(0L)
        ).isInstanceOf(NotFoundException.class);
    }
}
