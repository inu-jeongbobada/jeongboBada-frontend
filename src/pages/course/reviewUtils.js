import { mockReviews } from "./mock/reviews";

// 후기 정렬 기준 (모든 기준에서 내가 쓴 후기는 맨 위)
export const REVIEW_SORTS = {
  likes: { label: "공감순", compare: (a, b) => b.likes - a.likes },
  latest: { label: "최신순", compare: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  rating: { label: "별점순", compare: (a, b) => b.rating - a.rating || b.createdAt.localeCompare(a.createdAt) },
};
export const REVIEW_SORT_OPTIONS = Object.entries(REVIEW_SORTS).map(([value, { label }]) => ({ value, label }));

export function getCourseReviews(courseId) {
  return mockReviews.filter((review) => review.courseId === courseId);
}

export function sortReviews(reviews, sort) {
  const mine = reviews.filter((review) => review.isMine);
  const others = reviews.filter((review) => !review.isMine).sort(REVIEW_SORTS[sort].compare);
  return [...mine, ...others];
}

// 먼저 쓴 후기부터 익명 1, 익명 2 ... (내가 쓴 후기는 번호 없음)
export function getAnonymousNumbers(reviews) {
  const oldestFirst = reviews
    .filter((review) => !review.isMine)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return new Map(oldestFirst.map((review, index) => [review.id, index + 1]));
}
