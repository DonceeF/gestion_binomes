import "./App.css";
import Accueil from "./components/Accueil";
import Login from "./components/Login";
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  return (
    <>
      <BrowserRouter>
        {/* Routes */}
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/accueil" element={<Accueil />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
