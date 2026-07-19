package com.edusched.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.UNPROCESSABLE_ENTITY)
public class TimetableGenerationException extends RuntimeException {

    public TimetableGenerationException(String message) {
        super(message);
    }
}
