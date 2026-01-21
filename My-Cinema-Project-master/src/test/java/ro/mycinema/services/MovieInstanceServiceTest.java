package ro.mycinema.services;

import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
import ro.mycinema.entities.MovieInstance;
import ro.mycinema.exceptions.NotFoundException;
import ro.mycinema.repositories.MovieInstanceRepository;
import ro.mycinema.services.impl.MovieInstanceServiceImpl;

import java.util.Optional;

class MovieInstanceServiceTest {

    @Mock
    private MovieInstanceRepository movieInstanceRepository;

    @InjectMocks
    private MovieInstanceServiceImpl movieInstanceService;

    private MovieInstance movieInstance;

    private AutoCloseable mocks;

    @BeforeEach
    void setUp() {
        mocks = MockitoAnnotations.openMocks(this);

        movieInstance = new MovieInstance();
        movieInstance.setId(5L);
    }

    @Test
    void shouldReturnMovieInstanceById() throws NotFoundException {
        // arrange
        Mockito.when(movieInstanceRepository.findById(5L))
                .thenReturn(Optional.of(movieInstance));

        // act
        MovieInstance found = movieInstanceService.getMovieInstanceById(5L);

        // assert
        Assertions.assertThat(found).isNotNull();
    }

    @Test
    void shouldThrowNotFoundExceptionWhenMovieInstanceById() {
        // arrange
        Mockito.when(movieInstanceRepository.findById(0L))
                .thenReturn(Optional.empty());

        // assert
        Assertions.assertThatThrownBy(() ->
                movieInstanceService.getMovieInstanceById(0L)
        ).isInstanceOf(NotFoundException.class);
    }

    @AfterEach
    void tearDown() throws Exception {
        mocks.close();
        movieInstance = null;
    }
}
