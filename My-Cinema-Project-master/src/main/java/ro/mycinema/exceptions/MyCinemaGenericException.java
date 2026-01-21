package ro.mycinema.exceptions;

class MyCinemaGenericException extends Exception {

    MyCinemaGenericException(String message) {
        super(message);
    }

    MyCinemaGenericException(String message, Throwable cause) {
        super(message, cause);
    }
}
