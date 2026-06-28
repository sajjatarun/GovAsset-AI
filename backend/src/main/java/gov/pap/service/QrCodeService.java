package gov.pap.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.qrcode.QRCodeWriter;
import gov.pap.exception.ApiException;
import java.io.ByteArrayOutputStream;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class QrCodeService {
  public byte[] png(String value) {
    try {
      var matrix = new QRCodeWriter().encode(value, BarcodeFormat.QR_CODE, 320, 320);
      var out = new ByteArrayOutputStream();
      MatrixToImageWriter.writeToStream(matrix, "PNG", out);
      return out.toByteArray();
    } catch (Exception ex) {
      throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to generate QR code");
    }
  }
}
