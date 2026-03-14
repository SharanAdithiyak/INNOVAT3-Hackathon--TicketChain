import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { WalletProvider } from "./context/WalletContext";
import Navbar    from "./components/Navbar";
import Footer    from "./components/Footer";
import Home      from "./pages/Home";
import BuyTicket from "./pages/BuyTicket";
import MyTickets from "./pages/MyTickets";
import Verify    from "./pages/Verify";
import NotFound  from "./pages/NotFound";
import "./index.css";

export default function App() {
  return (
    <WalletProvider>
      <BrowserRouter>
        {/* Persistent background grid */}
        <div className="bg-grid" aria-hidden="true" />

        {/* Fixed navbar */}
        <Navbar />

        {/* Page routes */}
        <Routes>
          <Route path="/"           element={<Home />}      />
          <Route path="/events/:id" element={<BuyTicket />} />
          <Route path="/my-tickets" element={<MyTickets />} />
          <Route path="/verify"     element={<Verify />}    />
          <Route path="*"           element={<NotFound />}  />
        </Routes>

        {/* Footer on every page */}
        <Footer />
      </BrowserRouter>
    </WalletProvider>
  );
}
