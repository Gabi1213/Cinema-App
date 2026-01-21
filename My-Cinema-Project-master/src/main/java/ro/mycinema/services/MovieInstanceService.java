package ro.mycinema.services;

import ro.mycinema.entities.MovieInstance;
import ro.mycinema.exceptions.NotFoundException;

import java.util.List;

public interface MovieInstanceService {

    List<MovieInstance> getAllMovieInstances();

    MovieInstance getMovieInstanceById(Long id) throws NotFoundException;

    List<MovieInstance> getMovieInstanceByStartDate(String startDate);

    MovieInstance saveMovieInstance(MovieInstance movieInstance);

    MovieInstance updateMovieInstance(MovieInstance updatedMovieInstance);

    void deleteMovieInstance(Long id);
}
