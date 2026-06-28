package gov.pap.service;

import gov.pap.domain.AppUser;
import gov.pap.domain.Role;
import gov.pap.dto.AuthDtos.AuthResponse;
import gov.pap.dto.AuthDtos.LoginRequest;
import gov.pap.dto.AuthDtos.RefreshRequest;
import gov.pap.dto.AuthDtos.RegisterRequest;
import gov.pap.exception.ApiException;
import gov.pap.repository.AppUserRepository;
import gov.pap.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
  private final AppUserRepository users;
  private final PasswordEncoder encoder;
  private final JwtService jwt;
  private final AuthenticationManager authManager;
  public AuthService(AppUserRepository users, PasswordEncoder encoder, JwtService jwt, AuthenticationManager authManager) {
    this.users = users; this.encoder = encoder; this.jwt = jwt; this.authManager = authManager;
  }
  public AuthResponse register(RegisterRequest request) {
    if (users.findByEmail(request.email()).isPresent()) throw new ApiException(HttpStatus.CONFLICT, "Email already registered");
    var user = new AppUser();
    user.setEmail(request.email().toLowerCase());
    user.setPasswordHash(encoder.encode(request.password()));
    user.setFullName(request.fullName());
    user.setRole(request.role() == null ? Role.CITIZEN : request.role());
    users.save(user);
    return response(user);
  }
  public AuthResponse login(LoginRequest request) {
    authManager.authenticate(new UsernamePasswordAuthenticationToken(request.email(), request.password()));
    return response(users.findByEmail(request.email()).orElseThrow());
  }
  public AuthResponse refresh(RefreshRequest request) {
    var email = jwt.claims(request.refreshToken()).getSubject();
    return response(users.findByEmail(email).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid refresh token")));
  }
  private AuthResponse response(AppUser user) {
    return new AuthResponse(jwt.accessToken(user), jwt.refreshToken(user), user.getEmail(), user.getFullName(), user.getRole(), user.getPreferredLanguage());
  }
}
