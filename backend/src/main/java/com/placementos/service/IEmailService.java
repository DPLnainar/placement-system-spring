package com.placementos.service;

public interface IEmailService {
    void sendEmail(String to, String subject, String body);

    void sendHtmlEmail(String to, String subject, String htmlContent);
}
