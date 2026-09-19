package com.vitaezy.common.util;

import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.stereotype.Component;

import java.util.Locale;

/**
 * Utility component to retrieve localized messages using current request locale.
 */
@Component
public class Translator {

    private final MessageSource messageSource;

    public Translator(MessageSource messageSource) {
        this.messageSource = messageSource;
    }

    /**
     * Get message for current request locale.
     *
     * @param code Message bundle key
     * @return Localized string
     */
    public String toLocale(String code) {
        Locale locale = LocaleContextHolder.getLocale();
        return messageSource.getMessage(code, null, code, locale);
    }

    /**
     * Get parameterized message for current request locale.
     *
     * @param code Message bundle key
     * @param args Dynamic arguments to insert into placeholder {0}, {1}...
     * @return Localized string with replaced parameters
     */
    public String toLocale(String code, Object... args) {
        Locale locale = LocaleContextHolder.getLocale();
        return messageSource.getMessage(code, args, code, locale);
    }

    /**
     * Get current resolved Locale.
     *
     * @return Current active Locale
     */
    public Locale getCurrentLocale() {
        return LocaleContextHolder.getLocale();
    }
}
