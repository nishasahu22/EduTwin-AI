// //
// // import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// // import Login from "./pages/Login.jsx";
// // import Register from "./pages/Register";
// // import Dashboard from "./pages/Dashboard.jsx";
// //
// // function ProtectedRoute({ children }) {
// //   const isLoggedIn =
// //     Boolean(localStorage.getItem("token")) ||
// //     Boolean(localStorage.getItem("email"));
// //
// //   return isLoggedIn ? children : <Navigate to="/" replace />;
// // }
// //
// // function App() {
// //   return (
// //     <BrowserRouter>
// //       <Routes>
// //         <Route path="/" element={<Login />} />
// //         <Route path="/register" element={<Register />} />
// //         <Route
// //           path="/dashboard"
// //           element={
// //             <ProtectedRoute>
// //               <Dashboard />
// //             </ProtectedRoute>
// //           }
// //         />
// //
// //         <Route path="*" element={<Navigate to="/" replace />} />
// //       </Routes>
// //     </BrowserRouter>
// //   );
// // }
// //
// // export default App;
//
// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import Login from "./pages/Login.jsx";
// import Register from "./pages/Register";
// import Dashboard from "./pages/Dashboard.jsx";
// // import Students from "./pages/Students.jsx";
// import StudyPlanner from "./pages/StudyPlanner.jsx";
// import Students from "./pages/Students.jsx";
//
//
// function ProtectedRoute({ children }) {
//   const isLoggedIn =
//     Boolean(localStorage.getItem("token")) ||
//     Boolean(localStorage.getItem("email"));
//
//   return isLoggedIn ? children : <Navigate to="/" replace />;
// }
//
// function App() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<Login />} />
//         <Route path="/register" element={<Register />} />
//
//         <Route
//           path="/dashboard"
//           element={
//             <ProtectedRoute>
//               <Dashboard />
//             </ProtectedRoute>
//           }
//         />
//
//         <Route
//           path="/students"
//           element={
//             <ProtectedRoute>
//               <Students />
//             </ProtectedRoute>
//           }
//         />
//
//         <Route
//           path="/study-planner"
//           element={
//             <ProtectedRoute>
//               <StudyPlanner />
//             </ProtectedRoute>
//           }
//         />
//
//         <Route path="*" element={<Navigate to="/" replace />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }
//
// export default App;


import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard.jsx";
import StudyPlanner from "./pages/StudyPlanner.jsx";
import Students from "./pages/Students.jsx";
import Performance from "./pages/Performance.jsx";

function ProtectedRoute({ children }) {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("jwtToken");

  return token ? children : <Navigate to="/" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/students"
          element={
            <ProtectedRoute>
              <Students />
            </ProtectedRoute>
          }
        />

        <Route
          path="/performance"
          element={
            <ProtectedRoute>
              <Performance />
            </ProtectedRoute>
          }
        />

        <Route
          path="/study-planner"
          element={
            <ProtectedRoute>
              <StudyPlanner />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;