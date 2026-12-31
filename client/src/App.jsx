import { Routes, Route } from 'react-router';
import Layout from './shared/components/Layout.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import StyleguidePage from './pages/StyleguidePage.jsx';

// Front of House (diner app)
import HomePage from './features/diner/pages/HomePage.jsx';
import RestaurantPage from './features/diner/pages/RestaurantPage.jsx';
import CartPage from './features/diner/pages/CartPage.jsx';
import OrderTrackingPage from './features/diner/pages/OrderTrackingPage.jsx';
import ConciergePage from './features/diner/pages/ConciergePage.jsx';

// Back of House (kitchen app)
import OrderBoardPage from './features/kitchen/pages/OrderBoardPage.jsx';
import InventoryPage from './features/kitchen/pages/InventoryPage.jsx';
import SuppliersPage from './features/kitchen/pages/SuppliersPage.jsx';
import MenuManagerPage from './features/kitchen/pages/MenuManagerPage.jsx';
import SalesPage from './features/kitchen/pages/SalesPage.jsx';
import PhotoReviewPage from './features/kitchen/pages/PhotoReviewPage.jsx';

// Squad Rewards
import PassportPage from './features/rewards/pages/PassportPage.jsx';
import SharePhotoPage from './features/rewards/pages/SharePhotoPage.jsx';
import StarsPage from './features/rewards/pages/StarsPage.jsx';
import LeaderboardPage from './features/rewards/pages/LeaderboardPage.jsx';

// Adding a page? Add ONE line in your squad's block. Keeping blocks separate keeps merge conflicts small.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* ---------- FOH ---------- */}
        <Route index element={<HomePage />} />
        <Route path="restaurants/:slug" element={<RestaurantPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="orders/:id" element={<OrderTrackingPage />} />
        <Route path="concierge" element={<ConciergePage />} />

        {/* ---------- BOH ---------- */}
        <Route path="kitchen" element={<OrderBoardPage />} />
        <Route path="kitchen/inventory" element={<InventoryPage />} />
        <Route path="kitchen/suppliers" element={<SuppliersPage />} />
        <Route path="kitchen/menu" element={<MenuManagerPage />} />
        <Route path="kitchen/sales" element={<SalesPage />} />
        <Route path="kitchen/photos" element={<PhotoReviewPage />} />

        {/* ---------- RWD ---------- */}
        <Route path="rewards" element={<PassportPage />} />
        <Route path="rewards/share" element={<SharePhotoPage />} />
        <Route path="rewards/stars" element={<StarsPage />} />
        <Route path="rewards/leaderboard" element={<LeaderboardPage />} />

        {/* ---------- Platform ---------- */}
        <Route path="styleguide" element={<StyleguidePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
