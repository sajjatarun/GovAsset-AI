package gov.pap.ai;

import gov.pap.dto.OperationsDtos.PredictionResponse;
import gov.pap.dto.OperationsDtos.RouteAdvisoryResponse;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class AiClient {
  private final WebClient webClient;
  public AiClient(@Value("${pap.ai.baseUrl}") String baseUrl) { this.webClient = WebClient.builder().baseUrl(baseUrl).build(); }
  public PredictionResponse predict(String path, Map<String, Object> payload) {
    return webClient.post().uri(path).bodyValue(payload).retrieve().bodyToMono(PredictionResponse.class).block();
  }
  public RouteAdvisoryResponse routeAdvisory(Map<String, Object> payload) {
    return webClient.post().uri("/v1/routes/advisory").bodyValue(payload).retrieve().bodyToMono(RouteAdvisoryResponse.class).block();
  }
}
