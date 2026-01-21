package ro.mycinema.services;

import org.assertj.core.api.Assertions;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Mockito;
import org.mockito.MockitoAnnotations;
import ro.mycinema.entities.Person;
import ro.mycinema.exceptions.NotFoundException;
import ro.mycinema.repositories.PersonRepository;
import ro.mycinema.services.impl.PersonServiceImpl;

import java.util.Optional;

public class PersonServiceTest {

    @Mock
    private PersonRepository personRepository;

    @InjectMocks
    private PersonServiceImpl personService;

    private Person person;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.initMocks(this);
        person = new Person();
        person.setId(1L);
    }

    @Test
    public void shouldReturnPersonById() throws NotFoundException {
        // arrange
        Mockito.when(personRepository.findById(1L)).thenReturn(java.util.Optional.ofNullable(person));
        // act
        Person personById = personService.getPersonById(1L);
        // assert
        Assertions.assertThat(personById).isNotNull();
    }

    @Test
    void shouldThrowNotFoundExceptionWhenPersonById() {
        // arrange
        Mockito.when(personRepository.findById(0L))
                .thenReturn(Optional.empty());

        // assert
        Assertions.assertThatThrownBy(() ->
                personService.getPersonById(0L)
        ).isInstanceOf(NotFoundException.class);
    }
    @AfterEach
    public void tearDown() {
        person = null;
    }
}
