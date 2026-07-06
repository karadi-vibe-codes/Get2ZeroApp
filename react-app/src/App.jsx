import { Routes, Route } from "react-router-dom";
import TopNavbar from "./components/TopNavbar.jsx";
import HomePage from "./pages/HomePage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AddHomePage from "./pages/AddHomePage.jsx";

export default function App() {
  return (
    <>
      <TopNavbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/list-your-home" element={<AddHomePage />} />
      </Routes>
    </>
  );
}
