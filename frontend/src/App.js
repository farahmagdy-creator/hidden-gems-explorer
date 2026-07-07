import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import PlaceDetails from './pages/PlaceDetails';
import Favorites from './pages/Favorites';
import SubmitPlace from './pages/SubmitPlace';
import EditPlace from './pages/EditPlace';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';
import AdminRoute from './components/AdminRoute';

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="d-flex flex-column min-vh-100">
          <Navbar />
          <main className="flex-grow-1">
            <Routes>
              <Route path="/"            element={<Home />} />
              <Route path="/place/:id"   element={<PlaceDetails />} />
              <Route path="/place/:id/edit" element={<EditPlace />} />
              <Route path="/favorites"   element={<Favorites />} />
              <Route path="/submit"      element={<SubmitPlace />} />
              <Route path="/login"       element={<Login />} />
              <Route path="/profile"     element={<Profile />} />
              <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <Toaster position="top-right" />
      </AppProvider>
    </BrowserRouter>
  );
}
