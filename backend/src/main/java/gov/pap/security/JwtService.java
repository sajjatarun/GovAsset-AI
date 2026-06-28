package gov.pap.security;

import gov.pap.domain.AppUser;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
  private final SecretKey key;
  private final String issuer;
  private final long accessMinutes;
  private final long refreshDays;
  public JwtService(@Value("${pap.jwt.secret}") String secret, @Value("${pap.jwt.issuer}") String issuer, @Value("${pap.jwt.accessMinutes}") long accessMinutes, @Value("${pap.jwt.refreshDays}") long refreshDays) {
    this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    this.issuer = issuer;
    this.accessMinutes = accessMinutes;
    this.refreshDays = refreshDays;
  }
  public String accessToken(AppUser user) { return token(user, accessMinutes * 60); }
  public String refreshToken(AppUser user) { return token(user, refreshDays * 86400); }
  private String token(AppUser user, long seconds) {
    Instant now = Instant.now();
    return Jwts.builder().issuer(issuer).subject(user.getEmail()).claim("role", user.getRole().name()).issuedAt(Date.from(now)).expiration(Date.from(now.plusSeconds(seconds))).signWith(key).compact();
  }
  public Claims claims(String token) {
    return Jwts.parser().verifyWith(key).requireIssuer(issuer).build().parseSignedClaims(token).getPayload();
  }
}
