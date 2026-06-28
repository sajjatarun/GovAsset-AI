package gov.pap.web;

import gov.pap.dto.AuthDtos.*;
import gov.pap.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
  private final AuthService auth;
  public AuthController(AuthService auth) { this.auth = auth; }
  @PostMapping("/register") AuthResponse register(@Valid @RequestBody RegisterRequest request) { return auth.register(request); }
  @PostMapping("/login") AuthResponse login(@Valid @RequestBody LoginRequest request) { return auth.login(request); }
  @PostMapping("/refresh") AuthResponse refresh(@Valid @RequestBody RefreshRequest request) { return auth.refresh(request); }
}
