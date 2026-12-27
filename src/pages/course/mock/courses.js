// API 연동 전 임시 강의 데이터
import { mockReviews } from "./reviews";

const courses = [
  { id: 1, name: "객체지향프로그래밍", professor: "김교수", grade: 2, credits: 3, type: "전공필수", description: "자바를 이용해 클래스, 상속, 다형성 등 객체지향의 핵심 개념을 학습하는 강의입니다" },
  { id: 2, name: "데이터베이스", professor: "최교수", grade: 3, credits: 3, type: "전공필수", description: "관계형 데이터베이스의 설계 방법과 SQL 활용을 학습하는 강의입니다" },
  { id: 3, name: "소프트웨어공학", professor: "박교수", grade: 3, credits: 3, type: "전공필수", description: "요구사항 분석부터 설계, 테스트까지 소프트웨어 개발 과정을 학습하는 강의입니다" },
  { id: 4, name: "알고리즘", professor: "이교수", grade: 2, credits: 3, type: "전공필수", description: "정렬, 탐색, 그래프 등 주요 알고리즘의 원리와 효율성 분석을 학습하는 강의입니다" },
  { id: 5, name: "운영체제", professor: "박교수", grade: 3, credits: 3, type: "전공필수", description: "프로세스, 메모리, 파일 시스템 등 운영체제의 동작 원리를 학습하는 강의입니다" },
  { id: 6, name: "이산수학", professor: "김교수", grade: 1, credits: 3, type: "전공필수", description: "논리, 집합, 그래프 등 컴퓨터공학의 기초가 되는 수학을 학습하는 강의입니다" },
  { id: 7, name: "자료구조", professor: "이교수", grade: 2, credits: 3, type: "전공필수", description: "스택, 큐, 트리 등 데이터를 효율적으로 다루는 구조를 학습하는 강의입니다" },
  { id: 8, name: "컴퓨터구조", professor: "조교수", grade: 2, credits: 3, type: "전공필수", description: "컴퓨터의 기본 구조와 동작 원리를 학습하는 강의입니다" },
  { id: 9, name: "컴퓨터네트워크", professor: "최교수", grade: 3, credits: 3, type: "전공선택", description: "인터넷 프로토콜과 데이터 통신의 원리를 학습하는 강의입니다" },
  { id: 10, name: "웹프로그래밍", professor: "안교수", grade: 3, credits: 3, type: "전공선택", description: "HTML, CSS, JavaScript로 웹 페이지를 직접 만들어 보는 강의입니다" },
  { id: 11, name: "인공지능", professor: "안교수", grade: 4, credits: 3, type: "전공선택", description: "탐색, 기계학습 등 인공지능의 기본 개념과 응용을 학습하는 강의입니다" },
  { id: 12, name: "캡스톤디자인", professor: "조교수", grade: 4, credits: 2, type: "전공필수", description: "팀을 이루어 하나의 소프트웨어를 기획부터 완성까지 개발하는 강의입니다" },
  { id: 13, name: "프로그래밍기초", professor: "김교수", grade: 1, credits: 3, type: "전공필수", description: "프로그래밍을 처음 배우는 학생을 위한 기초 문법과 사고법을 학습하는 강의입니다" },
  { id: 14, name: "컴퓨터공학세미나", professor: "이교수", grade: 1, credits: 1, type: "전공선택", description: "컴퓨터공학의 여러 분야와 진로를 알아보는 세미나 강의입니다" },
];

// 평점은 후기 평균 (후기가 없으면 0)
function averageRating(courseId) {
  const ratings = mockReviews.filter((review) => review.courseId === courseId).map((review) => review.rating);
  if (ratings.length === 0) return 0;
  return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
}

export const mockCourses = courses.map((course) => ({ ...course, rating: averageRating(course.id) }));
