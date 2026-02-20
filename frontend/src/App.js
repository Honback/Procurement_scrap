import React, { useState, useCallback, useMemo } from 'react';
import './App.css';

const QUICK_KEYWORDS = ['행사', '이벤트', '축제', '행사대행', '행사용역', '페스티벌', '공연', '전시'];
const DATE_RANGES = [
  { label: '1주일', days: 7 },
  { label: '2주일', days: 14 },
  { label: '1개월', days: 30 },
];
const REGIONS = [
  '서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종',
  '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주',
];
const PRICE_SLIDER_MAX = 5000; // 50억 (백만원 단위)
const PRICE_STEP = 10; // 1천만원 단위

const CATEGORIES = [
  { value: 'all', label: '전체' },
  { value: 'service', label: '일반용역' },
  { value: 'thing', label: '물품' },
  { value: 'construction', label: '공사' },
  { value: 'etc', label: '기타' },
];

function formatSliderPrice(m) {
  if (m === 0) return '0원';
  if (m < 10) return m + '백만';
  if (m < 100) return (m / 10) + '천만';
  return (m / 100) + '억';
}

function formatPrice(val) {
  if (!val || val === '0') return '-';
  const num = Number(val);
  if (isNaN(num)) return val;
  if (num >= 100000000) return (num / 100000000).toFixed(1) + '억';
  if (num >= 10000) return (num / 10000).toFixed(0) + '만';
  return num.toLocaleString() + '원';
}

function getDefaultDates() {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 30);
  const fmt = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
  return { startDate: fmt(start), endDate: fmt(end) };
}

function toInputDate(yyyymmdd) {
  if (!yyyymmdd || yyyymmdd.length !== 8) return '';
  return yyyymmdd.slice(0, 4) + '-' + yyyymmdd.slice(4, 6) + '-' + yyyymmdd.slice(6, 8);
}

function fromInputDate(isoDate) {
  return isoDate.replace(/-/g, '');
}

export default function App() {
  const defaults = getDefaultDates();
  const [keyword, setKeyword] = useState('행사');
  const [category, setCategory] = useState('all');
  const [startDate, setStartDate] = useState(defaults.startDate);
  const [endDate, setEndDate] = useState(defaults.endDate);
  const [activeDateRange, setActiveDateRange] = useState(30);
  const [pageNo, setPageNo] = useState(1);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRegions, setSelectedRegions] = useState(new Set());
  const [priceMin, setPriceMin] = useState(0);
  const [priceMax, setPriceMax] = useState(PRICE_SLIDER_MAX);

  const search = useCallback(async (page = 1, overrideKeyword) => {
    const searchKeyword = overrideKeyword ?? keyword;
    setLoading(true);
    setError('');
    setPageNo(page);

    const params = new URLSearchParams({
      keyword: searchKeyword,
      category,
      pageNo: page,
      numOfRows: 20,
      startDate,
      endDate,
    });

    try {
      const res = await fetch(`/api/bids/search?${params}`);
      const data = await res.json();

      if (!data.success) {
        setError(data.error || 'API 호출 실패');
        setResults(null);
      } else {
        setResults(data);
      }
    } catch (e) {
      setError('서버 연결 실패: ' + e.message);
      setResults(null);
    } finally {
      setLoading(false);
    }
  }, [keyword, category, startDate, endDate]);

  const toggleRegion = (region) => {
    setSelectedRegions(prev => {
      const next = new Set(prev);
      if (next.has(region)) next.delete(region);
      else next.add(region);
      return next;
    });
  };

  const isFiltered = selectedRegions.size > 0 || priceMin > 0 || priceMax < PRICE_SLIDER_MAX;

  const filteredItems = useMemo(() => {
    if (!results?.items) return [];
    if (!isFiltered) return results.items;
    return results.items.filter(item => {
      if (selectedRegions.size > 0) {
        const org = (item.ntceInsttNm || '') + ' ' + (item.dminsttNm || '');
        if (![...selectedRegions].some(r => org.includes(r))) return false;
      }
      const price = Number(item.presmptPrce) || 0;
      const priceM = price / 1000000;
      if (priceM < priceMin) return false;
      if (priceMax < PRICE_SLIDER_MAX && priceM > priceMax) return false;
      return true;
    });
  }, [results, selectedRegions, priceMin, priceMax, isFiltered]);

  const handleSubmit = (e) => {
    e.preventDefault();
    search(1);
  };

  const totalPages = results ? Math.ceil(results.totalCount / 20) : 0;

  return (
    <div className="app">
      <header className="header">
        <a
          href="https://www.g2b.go.kr"
          target="_blank"
          rel="noopener noreferrer"
          className="nara-link"
        >
          나라장터 입찰공고 바로가기 &rarr;
        </a>
        <h1>나라장터 입찰공고 검색</h1>
        <p>공공조달 행사/이벤트 발주 모니터링</p>
      </header>

      <form className="search-form" onSubmit={handleSubmit}>
        <div className="search-row">
          <input
            type="text"
            className="search-input"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="검색어 입력"
          />
          <select
            className="category-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <button type="submit" className="search-btn" disabled={loading}>
            {loading ? '검색중...' : '검색'}
          </button>
        </div>

        <div className="date-row">
          <label>
            시작일
            <input
              type="date"
              value={toInputDate(startDate)}
              onChange={(e) => { setStartDate(fromInputDate(e.target.value)); setActiveDateRange(null); }}
            />
          </label>
          <label>
            종료일
            <input
              type="date"
              value={toInputDate(endDate)}
              onChange={(e) => { setEndDate(fromInputDate(e.target.value)); setActiveDateRange(null); }}
            />
          </label>
          <div className="date-range-btns">
            {DATE_RANGES.map((r) => (
              <button
                key={r.days}
                type="button"
                className={`date-range-chip ${activeDateRange === r.days ? 'active' : ''}`}
                onClick={() => {
                  const end = new Date();
                  const start = new Date();
                  start.setDate(start.getDate() - r.days);
                  const fmt = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
                  setStartDate(fmt(start));
                  setEndDate(fmt(end));
                  setActiveDateRange(r.days);
                }}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="quick-keywords">
          {QUICK_KEYWORDS.map((kw) => (
            <button
              key={kw}
              type="button"
              className={`keyword-chip ${keyword === kw ? 'active' : ''}`}
              onClick={() => { setKeyword(kw); search(1, kw); }}
            >
              {kw}
            </button>
          ))}
        </div>
      </form>

      <div className="filter-panel">
        <button
          type="button"
          className="filter-toggle"
          onClick={() => setShowFilters(!showFilters)}
        >
          상세 필터 {showFilters ? '▲' : '▼'}
          {isFiltered && <span className="filter-badge">적용중</span>}
        </button>

        {showFilters && (
          <div className="filter-content">
            <div className="filter-section">
              <div className="filter-label">
                지역
                {selectedRegions.size > 0 && (
                  <button
                    type="button"
                    className="filter-clear"
                    onClick={() => setSelectedRegions(new Set())}
                  >
                    초기화
                  </button>
                )}
              </div>
              <div className="region-checkboxes">
                {REGIONS.map(r => (
                  <label
                    key={r}
                    className={`region-chip ${selectedRegions.has(r) ? 'active' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedRegions.has(r)}
                      onChange={() => toggleRegion(r)}
                    />
                    {r}
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-section">
              <div className="filter-label">
                추정가격: {formatSliderPrice(priceMin)} ~ {priceMax >= PRICE_SLIDER_MAX ? '제한없음' : formatSliderPrice(priceMax)}
                {(priceMin > 0 || priceMax < PRICE_SLIDER_MAX) && (
                  <button
                    type="button"
                    className="filter-clear"
                    onClick={() => { setPriceMin(0); setPriceMax(PRICE_SLIDER_MAX); }}
                  >
                    초기화
                  </button>
                )}
              </div>
              <div className="range-slider">
                <div className="range-track">
                  <div
                    className="range-fill"
                    style={{
                      left: `${(priceMin / PRICE_SLIDER_MAX) * 100}%`,
                      right: `${100 - (priceMax / PRICE_SLIDER_MAX) * 100}%`,
                    }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={PRICE_SLIDER_MAX}
                  step={PRICE_STEP}
                  value={priceMin}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val < priceMax) setPriceMin(val);
                  }}
                  className="range-input range-min"
                />
                <input
                  type="range"
                  min={0}
                  max={PRICE_SLIDER_MAX}
                  step={PRICE_STEP}
                  value={priceMax}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val > priceMin) setPriceMax(val);
                  }}
                  className="range-input range-max"
                />
              </div>
              <div className="range-labels">
                <span>0원</span>
                <span>50억+</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && <div className="error-msg">{error}</div>}

      {results && (
        <div className="results">
          <div className="results-info">
            총 <strong>{results.totalCount}</strong>건
            {isFiltered
              ? <> (필터 적용: <strong>{filteredItems.length}</strong>건 표시)</>
              : <> (페이지 {pageNo}/{totalPages || 1})</>
            }
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>공고번호</th>
                  <th>공고명</th>
                  <th>공고기관</th>
                  <th>수요기관</th>
                  <th>개시일/공고일</th>
                  <th>마감일</th>
                  <th>추정가격</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item, idx) => (
                    <tr key={idx}>
                      <td className="nowrap">{item.bidNtceNo}-{item.bidNtceOrd}</td>
                      <td>
                        {item.bidNtceDtlUrl ? (
                          <a href={item.bidNtceDtlUrl} target="_blank" rel="noopener noreferrer">
                            {item.bidNtceNm}
                          </a>
                        ) : (
                          item.bidNtceNm
                        )}
                      </td>
                      <td>{item.ntceInsttNm}</td>
                      <td>{item.dminsttNm}</td>
                      <td className="nowrap">{(item.bidBeginDt || item.bidNtceDt)?.slice(0, 10)}</td>
                      <td className="nowrap">{item.bidClseDt?.slice(0, 10)}</td>
                      <td className="price">{formatPrice(item.presmptPrce)}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="7" className="empty">검색 결과가 없습니다</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button disabled={pageNo <= 1} onClick={() => search(pageNo - 1)}>이전</button>
              <span>{pageNo} / {totalPages}</span>
              <button disabled={pageNo >= totalPages} onClick={() => search(pageNo + 1)}>다음</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
