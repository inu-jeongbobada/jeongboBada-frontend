import { Routes, Route, Navigate } from "react-router-dom";

import AdminRoute from "../../components/admin/AdminRoute";
import AdminLayout from "../../components/admin/AdminLayout";
import AdminDashboard from "./AdminDashboard";
import AdminVerifications from "./AdminVerifications";
import AdminVerificationDetail from "./AdminVerificationDetail";
import AdminMembers from "./AdminMembers";
import AdminCourses from "./AdminCourses";
import AdminReviews from "./AdminReviews";
import AdminMaterials from "./AdminMaterials";

// /admin/* 하위 라우트. AdminRoute가 GET /api/users/me 로 ADMIN 여부를 먼저 확인한다.
function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="verifications" element={<AdminVerifications />} />
          <Route
            path="verifications/:userId"
            element={<AdminVerificationDetail />}
          />
          <Route path="members" element={<AdminMembers />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="materials" element={<AdminMaterials />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default AdminRoutes;
