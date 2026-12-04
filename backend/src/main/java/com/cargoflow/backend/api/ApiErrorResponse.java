package com.cargoflow.backend.api;

import java.util.Map;

public record ApiErrorResponse(boolean success, Error error) {

    public static ApiErrorResponse of(
            String code,
            String message,
            Map<String, String> details) {
        return new ApiErrorResponse(false, new Error(code, message, details));
    }

    public record Error(String code, String message, Map<String, String> details) {
    }
}
