package com.rorfost.schoolportal.auth.api;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EmailChangeRequest(
        @NotBlank(message = "હાલનો પાસવર્ડ જરૂરી છે.") String currentPassword,
        @NotBlank(message = "નવું ઈમેલ જરૂરી છે.")
                @Email(message = "માન્ય ઈમેલ સરનામું દાખલ કરો.")
                @Size(max = 255, message = "ઈમેલ ૨૫૫ અક્ષરથી વધુ ન હોવું જોઈએ.")
                String newEmail) {}
