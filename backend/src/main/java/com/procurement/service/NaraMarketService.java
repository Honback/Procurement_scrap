package com.procurement.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class NaraMarketService {

    private static final Logger log = LoggerFactory.getLogger(NaraMarketService.class);
    private static final String BASE_URL = "https://apis.data.go.kr/1230000/ad/BidPublicInfoService";
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${data.go.kr.api-key}")
    private String apiKey;

    // 카테고리별 API 엔드포인트 (나라장터 검색조건 - 공고명 검색 지원)
    private static final Map<String, String> CATEGORY_ENDPOINTS = Map.of(
            "service", "/getBidPblancListInfoServcPPSSrch",
            "thing", "/getBidPblancListInfoThngPPSSrch",
            "construction", "/getBidPblancListInfoCnstwkPPSSrch",
            "etc", "/getBidPblancListInfoEtcPPSSrch"
    );

    public Map<String, Object> searchBids(String keyword, String category,
                                           int pageNo, int numOfRows,
                                           String startDate, String endDate) {
        // 기본 날짜 범위: 최근 30일
        if (startDate == null || startDate.isBlank()) {
            startDate = LocalDate.now().minusDays(30).format(DATE_FMT);
        }
        if (endDate == null || endDate.isBlank()) {
            endDate = LocalDate.now().format(DATE_FMT);
        }

        // 전체 카테고리: 용역/물품/공사 모두 조회 후 합산
        if ("all".equals(category)) {
            return searchAllCategories(keyword, pageNo, numOfRows, startDate, endDate);
        }

        return searchSingleCategory(keyword, category, pageNo, numOfRows, startDate, endDate);
    }

    private Map<String, Object> searchAllCategories(String keyword, int pageNo, int numOfRows,
                                                     String startDate, String endDate) {
        int perCategory = Math.max(numOfRows / 3, 5);
        List<Map<String, String>> allItems = new ArrayList<>();
        int totalCount = 0;

        for (String cat : CATEGORY_ENDPOINTS.keySet()) {
            try {
                Map<String, Object> result = searchSingleCategory(keyword, cat, 1, perCategory, startDate, endDate);
                if (Boolean.TRUE.equals(result.get("success"))) {
                    totalCount += ((Number) result.get("totalCount")).intValue();
                    @SuppressWarnings("unchecked")
                    List<Map<String, String>> items = (List<Map<String, String>>) result.get("items");
                    allItems.addAll(items);
                }
            } catch (Exception e) {
                log.warn("전체 검색 중 {} 카테고리 실패: {}", cat, e.getMessage());
            }
        }

        // 입찰개시일시 기준 최신순 정렬 (없으면 공고일시 사용)
        allItems.sort((a, b) -> {
            String dateA = a.getOrDefault("bidBeginDt", "");
            if (dateA.isEmpty()) dateA = a.getOrDefault("bidNtceDt", "");
            String dateB = b.getOrDefault("bidBeginDt", "");
            if (dateB.isEmpty()) dateB = b.getOrDefault("bidNtceDt", "");
            return dateB.compareTo(dateA);
        });

        return Map.of(
                "success", true,
                "totalCount", totalCount,
                "items", allItems
        );
    }

    private Map<String, Object> searchSingleCategory(String keyword, String category,
                                                      int pageNo, int numOfRows,
                                                      String startDate, String endDate) {
        String endpoint = CATEGORY_ENDPOINTS.getOrDefault(category,
                CATEGORY_ENDPOINTS.get("service"));

        // 종료일이 오늘 이후면 오늘 날짜로 조정 (미래 날짜 시 API 빈 결과 방지)
        String today = LocalDate.now().format(DATE_FMT);
        String effectiveEndDate = endDate.compareTo(today) > 0 ? today : endDate;

        String inqryBgnDt = startDate + "0000";
        String inqryEndDt = effectiveEndDate + "2359";

        URI uri = UriComponentsBuilder.fromHttpUrl(BASE_URL + endpoint)
                .queryParam("ServiceKey", apiKey)
                .queryParam("pageNo", pageNo)
                .queryParam("numOfRows", numOfRows)
                .queryParam("type", "json")
                .queryParam("inqryDiv", "1")
                .queryParam("inqryBgnDt", inqryBgnDt)
                .queryParam("inqryEndDt", inqryEndDt)
                .queryParam("bidNtceNm", keyword)
                .encode()
                .build()
                .toUri();

        log.info("나라장터 API 호출: keyword={}, category={}, uri={}", keyword, category, uri);

        try {
            String response = restTemplate.getForObject(uri, String.class);
            return parseResponse(response);
        } catch (Exception e) {
            log.error("나라장터 API 호출 실패", e);
            return Map.of(
                    "success", false,
                    "error", e.getMessage(),
                    "items", Collections.emptyList(),
                    "totalCount", 0
            );
        }
    }

    private Map<String, Object> parseResponse(String json) {
        try {
            JsonNode root = objectMapper.readTree(json);
            JsonNode response = root.path("response");

            String resultCode = response.path("header").path("resultCode").asText();
            if (!"00".equals(resultCode)) {
                String msg = response.path("header").path("resultMsg").asText("알 수 없는 오류");
                return Map.of("success", false, "error", msg, "items", Collections.emptyList(), "totalCount", 0);
            }

            JsonNode body = response.path("body");
            int totalCount = body.path("totalCount").asInt(0);

            List<Map<String, String>> items = new ArrayList<>();
            JsonNode itemsNode = body.path("items");

            // data.go.kr 응답 형식: items가 배열이거나, items.item 안에 배열이 있는 경우 모두 처리
            if (itemsNode.isArray()) {
                for (JsonNode item : itemsNode) {
                    items.add(extractBidItem(item));
                }
            } else if (itemsNode.isObject()) {
                JsonNode itemArray = itemsNode.path("item");
                if (itemArray.isArray()) {
                    for (JsonNode item : itemArray) {
                        items.add(extractBidItem(item));
                    }
                } else if (itemArray.isObject()) {
                    // 단건 결과
                    items.add(extractBidItem(itemArray));
                }
            }

            return Map.of(
                    "success", true,
                    "totalCount", totalCount,
                    "items", items
            );
        } catch (Exception e) {
            log.error("응답 파싱 실패", e);
            return Map.of("success", false, "error", "응답 파싱 실패: " + e.getMessage(),
                    "items", Collections.emptyList(), "totalCount", 0);
        }
    }

    private Map<String, String> extractBidItem(JsonNode item) {
        Map<String, String> bid = new LinkedHashMap<>();
        bid.put("bidNtceNo", item.path("bidNtceNo").asText(""));
        bid.put("bidNtceOrd", item.path("bidNtceOrd").asText(""));
        bid.put("bidNtceNm", item.path("bidNtceNm").asText(""));
        bid.put("ntceInsttNm", item.path("ntceInsttNm").asText(""));
        bid.put("dminsttNm", item.path("dminsttNm").asText(""));
        bid.put("bidNtceDt", item.path("bidNtceDt").asText(""));
        bid.put("bidBeginDt", item.path("bidBeginDt").asText(""));
        bid.put("bidClseDt", item.path("bidClseDt").asText(""));
        bid.put("opengDt", item.path("opengDt").asText(""));
        bid.put("ntceKindNm", item.path("ntceKindNm").asText(""));
        bid.put("cntrctMthdNm", item.path("cntrctMthdNm").asText(""));
        bid.put("presmptPrce", item.path("presmptPrce").asText(""));
        bid.put("asignBdgtAmt", item.path("asignBdgtAmt").asText(""));
        bid.put("bidNtceDtlUrl", item.path("bidNtceDtlUrl").asText(""));
        return bid;
    }
}
