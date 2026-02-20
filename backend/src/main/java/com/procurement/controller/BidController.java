package com.procurement.controller;

import com.procurement.service.NaraMarketService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/bids")
public class BidController {

    private final NaraMarketService naraMarketService;

    public BidController(NaraMarketService naraMarketService) {
        this.naraMarketService = naraMarketService;
    }

    /**
     * 입찰공고 검색
     * @param keyword  검색 키워드 (예: 행사, 이벤트, 축제)
     * @param category 카테고리 (service=용역, thing=물품, construction=공사)
     * @param pageNo   페이지 번호
     * @param numOfRows 페이지당 건수
     * @param startDate 조회 시작일 (yyyyMMdd)
     * @param endDate   조회 종료일 (yyyyMMdd)
     */
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchBids(
            @RequestParam(defaultValue = "행사") String keyword,
            @RequestParam(defaultValue = "service") String category,
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "20") int numOfRows,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {

        Map<String, Object> result = naraMarketService.searchBids(
                keyword, category, pageNo, numOfRows, startDate, endDate);
        return ResponseEntity.ok(result);
    }
}
