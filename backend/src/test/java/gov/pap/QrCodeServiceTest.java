package gov.pap;

import gov.pap.service.QrCodeService;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class QrCodeServiceTest {
  @Test
  void generatesPngQrCode() {
    var png = new QrCodeService().png("PAP:test");
    assertThat(png).isNotEmpty();
    assertThat(png[0]).isEqualTo((byte) 0x89);
  }
}
