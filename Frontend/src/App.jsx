// src/App.jsx
import { Routes, Route } from "react-router-dom";
import ClientContext from "./context/ClientContext";

// Public pages
import Start from "./pages/Start";
import ClientLogin from "./pages/ClientLogin";
import ClientSignup from "./pages/ClientSignup";
import GuardLogin from "./pages/GuardLogin";
import GuardSignup from "./pages/GuardSignup";
import ClientHome from "./pages/ClientHome";
import ClientProtectWrapper from "./pages/ClientProtectedWrapper";
import GuardHome from "./pages/GuardHome";
import GuardProtectedWrapper from "./pages/GuardProtectedWrapper";
import GuardTasks from "./pages/GuardTasks";
import GuardProfile from "./pages/GuardProfile";
import GuardSetting from "./pages/GuardSetting";
import GuardNotification from "./pages/GuardNotification";

const App = () => {
  return (
    <ClientContext>
      <Routes>
        <Route path="/" element={<Start />} />

        {/* CLIENT */}
        <Route path="/client/login" element={<ClientLogin />} />
        <Route path="/client/signup" element={<ClientSignup />} />
        <Route
          path="/client/home"
          element={
            <ClientProtectWrapper>
              <ClientHome />
            </ClientProtectWrapper>
          }
        />

        {/* GUARD */}
        <Route path="/guard/login" element={<GuardLogin />} />
        <Route path="/guard/signup" element={<GuardSignup />} />
        <Route
          path="/guard/home"
          element={
            <GuardProtectedWrapper>
              <GuardHome />
            </GuardProtectedWrapper>
          }
        />
        <Route
          path="/guard/guardTasks"
          element={
            <GuardProtectedWrapper>
              <GuardTasks />
            </GuardProtectedWrapper>
          }
        />
        <Route
          path="/guard/guardProfile"
          element={
            <GuardProtectedWrapper>
              <GuardProfile />
            </GuardProtectedWrapper>
          }
        />
        <Route
          path="/guard/guardSettings"
          element={
            <GuardProtectedWrapper>
              <GuardSetting />
            </GuardProtectedWrapper>
          }
        />
        <Route
          path="/guard/guardNotification"
          element={
            <GuardProtectedWrapper>
              <GuardNotification />
            </GuardProtectedWrapper>
          }
        />
      </Routes>
    </ClientContext>
  );
};

export default App;
