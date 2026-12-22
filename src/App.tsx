// ------------- Import router -------------
import { Routes, Route, Navigate } from "react-router-dom";
import { Home } from "./views/Home";
import { Menus } from "./views/Menus";
import { Products } from "./views/Products";
import { TechDataSheets } from "./views/TechDataSheets";
import { MainLayout } from "./layouts/MainLayout";
import { NotFound } from "./views/NotFound";
import { Login } from "./views/Login";
import { SignUp } from "./views/SignUp";
import { FirstAccess } from "./views/FirstAccess";
import { OwnerPage } from "./views/OwnerPage";
//------------- Import components -------------
import { ProtectedRoute } from "./components/ProtectedRoute";

function App() {
  return (
    <>
      <Routes>
        <Route path="*" element={<NotFound />} />
        {/* ------------- Guest routes ------------- */}
        <Route element={<ProtectedRoute access="guest" />}>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>
        {/* ------------- No company routes ------------- */}
        <Route element={<ProtectedRoute access="no-company" />}>
          <Route path="/first-access" element={<FirstAccess />} />
        </Route>
        {/* ------------- Member routes ------------- */}
        <Route element={<ProtectedRoute access="member" />}>
          <Route path="/home" element={<Home />} />

          <Route element={<MainLayout />}>
            <Route path="/menus" element={<Menus />} />
            <Route path="/products" element={<Products />} />
            <Route path="/technical-data-sheets" element={<TechDataSheets />} />
          </Route>
        </Route>
        {/* ------------- Owner routes ------------- */}
        <Route element={<ProtectedRoute access="owner" />}>
          <Route element={<MainLayout />}>
            <Route path="/ownerPage" element={<OwnerPage />} />
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default App;
