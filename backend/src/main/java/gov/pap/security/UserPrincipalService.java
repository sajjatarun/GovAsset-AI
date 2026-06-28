package gov.pap.security;

import gov.pap.repository.AppUserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class UserPrincipalService implements UserDetailsService {
  private final AppUserRepository users;
  public UserPrincipalService(AppUserRepository users) { this.users = users; }
  @Override
  public UserDetails loadUserByUsername(String email) {
    var user = users.findByEmail(email).orElseThrow(() -> new UsernameNotFoundException(email));
    return new User(user.getEmail(), user.getPasswordHash(), user.isActive(), true, true, true, java.util.List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())));
  }
}
