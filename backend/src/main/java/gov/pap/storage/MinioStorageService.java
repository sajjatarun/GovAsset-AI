package gov.pap.storage;

import gov.pap.exception.ApiException;
import io.minio.BucketExistsArgs;
import io.minio.GetPresignedObjectUrlArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.http.Method;
import java.io.ByteArrayInputStream;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MinioStorageService {
  private static final Set<String> ALLOWED = Set.of("application/pdf", "image/png", "image/jpeg", "image/webp");
  private final MinioClient client;
  private final String bucket;
  public MinioStorageService(@Value("${pap.minio.endpoint}") String endpoint, @Value("${pap.minio.accessKey}") String accessKey, @Value("${pap.minio.secretKey}") String secretKey, @Value("${pap.minio.bucket}") String bucket) {
    this.client = MinioClient.builder().endpoint(endpoint).credentials(accessKey, secretKey).build();
    this.bucket = bucket;
  }
  public String upload(MultipartFile file, String prefix) {
    if (file.isEmpty() || file.getSize() > 25_000_000) throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid file size");
    if (!ALLOWED.contains(file.getContentType())) throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported file type");
    return put(prefix + "/" + UUID.randomUUID() + "-" + clean(file.getOriginalFilename()), bytes(file), file.getContentType());
  }
  public String put(String key, byte[] data, String contentType) {
    try {
      ensureBucket();
      client.putObject(PutObjectArgs.builder().bucket(bucket).object(key).stream(new ByteArrayInputStream(data), data.length, -1).contentType(contentType).build());
      return key;
    } catch (Exception ex) {
      throw new ApiException(HttpStatus.BAD_GATEWAY, "Object storage unavailable");
    }
  }
  public String signedUrl(String key) {
    try {
      return client.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder().method(Method.GET).bucket(bucket).object(key).expiry(3600).build());
    } catch (Exception ex) {
      throw new ApiException(HttpStatus.BAD_GATEWAY, "Unable to sign object URL");
    }
  }
  private void ensureBucket() throws Exception {
    if (!client.bucketExists(BucketExistsArgs.builder().bucket(bucket).build())) client.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
  }
  private static byte[] bytes(MultipartFile file) {
    try { return file.getBytes(); } catch (Exception ex) { throw new ApiException(HttpStatus.BAD_REQUEST, "Unable to read file"); }
  }
  private static String clean(String name) { return name == null ? "upload.bin" : name.replaceAll("[^A-Za-z0-9._-]", "_"); }
}
