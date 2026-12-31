import { lazy, Suspense, useLayoutEffect } from "react";
import { createBrowserRouter, createRoutesFromElements, Outlet, Route, useLocation } from "react-router";
import { RouterProvider } from "react-router/dom";
import { LazyMotion } from "motion/react";

import { useAnimations } from "./store/useAnimations";

import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";

const features = import("./animations/features").then((module) => module.default);
const loadFeatures = () => features;
features.catch(() => useAnimations.setState({ ready: false }));

const Landing = lazy(() => import("./pages/Landing"));
const Auth = lazy(() => import("./pages/Auth"));
const Profile = lazy(() => import("./pages/Profile"));
const Settings = lazy(() => import("./pages/Settings"));
const Home = lazy(() => import("./pages/Home"));
const SupportFAQs = lazy(() => import("./pages/SupportFAQs"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const Reviews = lazy(() => import("./pages/Reviews"));
const Reception = lazy(() => import("./pages/admin/Reception"));
const Events = lazy(() => import("./pages/Events"));
const EventView = lazy(() => import("./pages/EventView"));
const EventEditor = lazy(() => import("./pages/admin/EventEditor"));
const Bookings = lazy(() => import("./pages/Bookings"));
const Transactions = lazy(() => import("./pages/admin/Transactions"));
const Cart = lazy(() => import("./pages/Cart"));
const NotFound = lazy(() => import("./pages/NotFound"));

function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    if (pathname === "/") document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, [pathname]);

  return (
    <Suspense>
      <Outlet />
    </Suspense>
  );
}

const router = createBrowserRouter(createRoutesFromElements(
  <Route element={<ScrollToTop />}>
    <Route path="/" element={<Landing />} />
    <Route path="/auth" element={<Auth />} />
    <Route path="*" element={<NotFound />} />
    <Route element={<AppLayout />}>
      <Route element={<ProtectedRoute roles={["USER", undefined]} />}>
        <Route path="/events/:slug" element={<EventView />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/events" element={<Events />} />
        <Route path="/support" element={<SupportFAQs />} />
        <Route element={<ProtectedRoute roles={["USER"]} />}>
          <Route path="/home" element={<Home />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/cart" element={<Cart />} />
        </Route>
        <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
          <Route path="/profile/:id" element={<Profile />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/reception" element={<Reception />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/add-event" element={<EventEditor />} />
          <Route path="/edit-event/:slug" element={<EventEditor />} />
        </Route>
      </Route>
    </Route>
  </Route>
));

export default function App() {
  const ready = useAnimations((state) => state.ready);

  return (
    <LazyMotion features={loadFeatures}>
      <RouterProvider key={ready} router={router} />
    </LazyMotion>
  );
}