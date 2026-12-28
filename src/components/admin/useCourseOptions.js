import { useEffect, useState } from "react";

import { getAdminCourses } from "../../api/admin";

// 강의 필터 선택지 [[courseId, 이름]]. 실패해도 목록은 볼 수 있게 목록 조회와 따로 처리한다.
export default function useCourseOptions() {
  const [state, setState] = useState({ options: [], failed: false });

  useEffect(() => {
    let ignore = false;
    getAdminCourses()
      .then((courses) => {
        if (ignore) return;
        setState({
          options: courses.map((course) => [
            String(course.courseId),
            course.hidden ? `${course.courseName} (숨김)` : course.courseName,
          ]),
          failed: false,
        });
      })
      .catch(() => {
        if (!ignore) setState({ options: [], failed: true });
      });
    return () => {
      ignore = true;
    };
  }, []);

  return state;
}
