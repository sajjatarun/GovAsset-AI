package gov.pap.web;

import gov.pap.exception.ApiException;
import gov.pap.repository.AppUserRepository;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {
  private final AppUserRepository users;
  public UserController(AppUserRepository users) { this.users = users; }
  @PatchMapping("/me/language")
  Map<String, String> updateLanguage(Authentication authentication, @RequestBody Map<String, String> body) {
    var language = body.getOrDefault("language", "en");
    if (!java.util.Set.of("en", "kn", "hi").contains(language)) throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported language");
    var user = users.findByEmail(authentication.getName()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    user.setPreferredLanguage(language);
    users.save(user);
    return Map.of("language", language);
  }
}
