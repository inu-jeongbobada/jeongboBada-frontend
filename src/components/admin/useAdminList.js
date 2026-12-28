import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { redirectOnAuthError } from "./adminUtils";

export const PAGE_SIZE = 20;

// 주소의 page는 1부터, 서버의 page는 0부터
const readPage = (params) => {
  const page = Number(params.get("page"));
  return Number.isInteger(page) && page >= 1 && page <= 10000 ? page - 1 : 0;
};

// 관리자 목록 화면의 검색 조건·페이지·조회 상태를 관리한다.
// 조건은 주소에 저장해 새로고침과 뒤로 가기에도 유지된다.
// - fetchPage({ page, size, ...filters }): 서버 조회 함수. 화면 밖에 선언해 매번 바뀌지 않게 한다.
// - readFilters(params): URLSearchParams → 검색 조건
// - privateKeyword: 검색어가 학번·이메일일 수 있으면 true. 주소 대신 방문 기록의 state에만 남긴다.
export default function useAdminList({
  fetchPage,
  readFilters,
  privateKeyword = false,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = readFilters(searchParams);
  if (privateKeyword) filters.keyword = location.state?.keyword ?? "";
  const filterKey = JSON.stringify(filters);
  const page = readPage(searchParams);

  // 결과를 조회한 조건과 함께 저장해, 조건이 바뀌면 자연스럽게 "불러오는 중"이 된다.
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [reloadKey, setReloadKey] = useState(0);
  const [notice, setNotice] = useState(null);

  const requestKey = `${filterKey}:${page}:${reloadKey}`;

  const moveTo = (nextFilters, nextPage, options) => {
    const { keyword, ...rest } = nextFilters;
    const params = Object.fromEntries(
      Object.entries(privateKeyword ? rest : nextFilters).filter(
        ([, value]) => value,
      ),
    );
    if (nextPage > 0) params.page = String(nextPage + 1);
    setSearchParams(params, {
      ...options,
      state: privateKeyword && keyword ? { keyword } : null,
    });
  };

  useEffect(() => {
    let ignore = false;

    fetchPage({ ...JSON.parse(filterKey), page, size: PAGE_SIZE })
      .then((data) => {
        if (!ignore) setResult({ key: requestKey, data, error: null });
      })
      .catch((error) => {
        if (ignore || redirectOnAuthError(error, navigate)) return;
        setResult({ key: requestKey, data: null, error });
      });

    return () => {
      ignore = true;
    };
  }, [fetchPage, filterKey, page, requestKey, navigate]);

  // 마지막 페이지의 항목을 모두 지운 경우처럼 없는 페이지면 마지막 페이지로 옮긴다.
  const totalPages = result.data?.totalPages ?? 0;
  const outOfRange =
    result.key === requestKey && totalPages > 0 && page >= totalPages;
  useEffect(() => {
    if (outOfRange) moveTo(filters, totalPages - 1, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 범위를 벗어났을 때 한 번만 옮긴다
  }, [outOfRange]);

  const reload = () => setReloadKey((key) => key + 1);

  return {
    filters,
    filterKey,
    hasFilter: Object.values(filters).some(Boolean),
    page,
    loading: result.key !== requestKey || outOfRange,
    error: result.error,
    data: result.data,
    // 다시 불러오는 동안에는 직전 목록이 남아 있다 (선택한 항목의 상세 패널 유지용)
    items: result.data?.items ?? [],
    notice,
    setNotice,
    reload,
    search: (nextFilters) => {
      setNotice(null);
      moveTo(nextFilters, 0);
      reload();
    },
    changePage: (nextPage) => {
      setNotice(null);
      moveTo(filters, nextPage);
    },
  };
}
