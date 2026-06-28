package gov.pap.dto;

import gov.pap.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class AuthDtos {
  public record LoginRequest(@Email String email, @NotBlank String password) {}
  public record RegisterRequest(@Email String email, @NotBlank String password, @NotBlank String fullName, Role role) {}
  public record AuthResponse(String accessToken, String refreshToken, String email, String fullName, Role role, String preferredLanguage) {}
  public record RefreshRequest(@NotBlank String refreshToken) {}
}
