// 후기 정렬 기준
export const REVIEW_SORTS = {
  latest: { label: "최신순", compare: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  rating: { label: "별점순", compare: (a, b) => b.rating - a.rating || b.createdAt.localeCompare(a.createdAt) },
};
export const REVIEW_SORT_OPTIONS = Object.entries(REVIEW_SORTS).map(([value, { label }]) => ({ value, label }));

export function sortReviews(reviews, sort) {
  return [...reviews].sort(REVIEW_SORTS[sort].compare);
}

// 먼저 쓴 후기부터 익명 1, 익명 2 ...
export function getAnonymousNumbers(reviews) {
  const oldestFirst = [...reviews].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return new Map(oldestFirst.map((review, index) => [review.id, index + 1]));
}