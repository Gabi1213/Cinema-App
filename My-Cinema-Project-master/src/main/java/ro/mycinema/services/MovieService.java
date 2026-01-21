package ro.mycinema.services;

import ro.mycinema.entities.Movie;
import ro.mycinema.exceptions.NotFoundException;

import java.util.List;

public interface MovieService {

    List<Movie> getAllMovies();

    Movie getMovieById(Long id) throws NotFoundException;

    Movie saveMovie(Movie movie);

    Movie updateMovie(Movie updatedMovie);

    void deleteMovie(Long id);
}
