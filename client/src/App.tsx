
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Spin } from "antd";

// Lazy load components
const AdminLayout = lazy(() => import("./components/layout/AdminLayout"));
const ProtectedRoute = lazy(() => import("./app/ProtectedRoute"));
const Login = lazy(() => import("./pages/login/Login"));
const Customers = lazy(() => import("./pages/customers/Customers"));
const Production = lazy(() => import("./pages/production/Production"));
const Purchase = lazy(() => import("./pages/purchase/Purchase"));
const Dashboard = lazy(() => import("./pages/Dashboard"));

// Loading component
const LoadingFallback = () => (
  <div className="flex justify-center items-center h-screen">
    <Spin size="large" />
  </div>
);

// Wrap components with Suspense
const SuspenseWrapper = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<LoadingFallback />}>
    {children}
  </Suspense>
);

function Products() {
  return <div>Products page</div>;
}

const router = createBrowserRouter([
  { 
    path: "/", 
    element: <Navigate to="/login" replace /> 
  },
  { 
    path: "/login", 
    element: (
      <SuspenseWrapper>
        <Login />
      </SuspenseWrapper>
    ) 
  },
  {
    element: (
      <SuspenseWrapper>
        <ProtectedRoute />
      </SuspenseWrapper>
    ),
    children: [
      {
        path: "/admin",
        element: (
          <SuspenseWrapper>
            <AdminLayout />
          </SuspenseWrapper>
        ),
        children: [
          { 
            index: true, 
            element: (
              <SuspenseWrapper>
                <Dashboard />
              </SuspenseWrapper>
            ) 
          },
          { 
            path: "products", 
            element: <Products /> 
          },
          { 
            path: "customers", 
            element: (
              <SuspenseWrapper>
                <Customers />
              </SuspenseWrapper>
            ) 
          },
          { 
            path: "production", 
            element: (
              <SuspenseWrapper>
                <Production />
              </SuspenseWrapper>
            ) 
          },
          { 
            path: "purchase", 
            element: (
              <SuspenseWrapper>
                <Purchase />
              </SuspenseWrapper>
            ) 
          },
          { 
            path: "purchase/vendors", 
            element: (
              <SuspenseWrapper>
                <Purchase />
              </SuspenseWrapper>
            ) 
          },
          { 
            path: "purchase/orders", 
            element: (
              <SuspenseWrapper>
                <Purchase />
              </SuspenseWrapper>
            ) 
          },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
