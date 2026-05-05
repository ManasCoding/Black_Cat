import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Collection from './pages/Collection';
import Shop from './pages/Shop';
import Blog from './pages/Blog';
import Contact from './pages/Contact';
import AdminUpload from './pages/AdminUpload';
import AdminLogin from './pages/AdminLogin';
import AdminRoute from './components/AdminRoute';
import AdminLayout from './pages/AdminDashboard';
import AdminOverview from './pages/AdminOverview';
import AdminAnalytics from './pages/AdminAnalytics';
import AdminProducts from './pages/AdminProducts';
import AdminCustomers from './pages/AdminCustomers';
import AdminCoupons from './pages/AdminCoupons';
import AdminSettings from './pages/AdminSettings';
import AdminProductDetails from './pages/AdminProductDetails';
import PlaceholderSection from './pages/PlaceholderSection';
import CartPage from './pages/Cart';
import MyOrders from './pages/MyOrders';
import AdminOrders from './pages/AdminOrders';
import Profile from './pages/Profile';
import ProfileLayout from './pages/ProfileLayout';
import AccountSettings from './pages/AccountSettings';
import Wishlist from './pages/Wishlist';
import MyReviews from './pages/MyReviews';
import MyCoupons from './pages/MyCoupons';
import MyNotifications from './pages/MyNotifications';
import ProductDetails from './pages/ProductDetails';
import Footer from './components/Footer';

const LayoutWrapper = ({ children }) => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminPath && <Header />}
      <main className={!isAdminPath ? "main-content" : ""}>
        {children}
      </main>
      {!isAdminPath && <Footer />}
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <Router>
            <LayoutWrapper>
              <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgotpassword" element={<ForgotPassword />} />
              <Route path="/resetpassword/:token" element={<ResetPassword />} />
              <Route path="/collection" element={<Collection />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/contact" element={<Contact />} />
              <Route 
                path="/admin" 
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                } 
              >
                <Route index element={<AdminOverview />} />
                <Route path="analytics" element={<AdminAnalytics />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="product-details" element={<AdminProductDetails />} />
                <Route path="add-product" element={<AdminUpload />} />
                
                {/* Real Sections */}
                <Route path="customers" element={<AdminCustomers />} />
                <Route path="coupons" element={<AdminCoupons />} />
                <Route path="settings" element={<AdminSettings />} />

                {/* Placeholders for remaining sections */}
                <Route path="customer-details" element={<PlaceholderSection name="Customer Insights" />} />
                <Route path="reviews" element={<PlaceholderSection name="Product Reviews" />} />
                <Route path="messages" element={<PlaceholderSection name="Messages" />} />
                <Route path="notifications" element={<PlaceholderSection name="Notifications" />} />
                <Route path="marketing" element={<PlaceholderSection name="Marketing Campaigns" />} />
                <Route path="reports" element={<PlaceholderSection name="Reports" />} />
                <Route path="activity-logs" element={<PlaceholderSection name="Activity Logs" />} />
                <Route path="system-status" element={<PlaceholderSection name="System Status" />} />
                <Route path="customization" element={<PlaceholderSection name="Store Customization" />} />
                <Route path="team" element={<PlaceholderSection name="Team Management" />} />
                <Route path="subscription" element={<PlaceholderSection name="Subscription Plan" />} />
              </Route>
              
              <Route path="/cart" element={<CartPage />} />
              
              {/* Profile Dashboard Nested Routes */}
              <Route path="/profile" element={<ProfileLayout />}>
                <Route index element={<Profile />} />
                <Route path="orders" element={<MyOrders />} />
                <Route path="wishlist" element={<Wishlist />} />
                <Route path="settings" element={<AccountSettings />} />
                <Route path="reviews" element={<MyReviews />} />
                <Route path="coupons" element={<MyCoupons />} />
                <Route path="notifications" element={<MyNotifications />} />
              </Route>

              <Route path="/admin-login" element={<AdminLogin />} />
              </Routes>
            </LayoutWrapper>
          </Router>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
