import { createBrowserRouter } from "react-router";
import App from "./App";
import HomePage from "./pages/HomePage";
import CartPage from "./pages/CartPage";
import OrdersPage from "./pages/OrdersPage";
import ProtectedRoute from "./ProtectedRoute";
import CheckoutReturnPage from "./pages/CheckoutReturnPage";
import ProductPage from "./pages/ProductPage";
import OrderDetailsPage from "./pages/OrderDetailsPage";
import OrderVideoPage from "./pages/OrderVideoPage";
import OrderChatPage from "./pages/OrderChatPage";
import OrderSummaryPage from "./pages/OrderSummaryPage";
import AdminProductsPage from "./pages/AdminProductsPage";

export const router = createBrowserRouter([
  {
    Component: App,
    children: [
      {
        index: true,
        Component: HomePage,
      },
      {
        path: "cart",
        Component: CartPage,
      },
      {
        path: "product/:slug",
        Component: ProductPage,
      },
      {
        path: "checkout/return",
        Component: CheckoutReturnPage,
      },

      {
        Component: ProtectedRoute,
        children: [
          {
            path: "orders",
            Component: OrdersPage,
          },
          {
            path: "orders/:id/call",
            Component: OrderVideoPage,
          },
          {
            path: "admin",
            Component: AdminProductsPage,
          },
          {
            path: "orders/:id",
            Component: OrderDetailsPage,
            children: [
              {
                index: true,
                Component: OrderSummaryPage,
              },
              {
                path: "chat",
                Component: OrderChatPage,
              },
            ],
          },
        ],
      },
    ],
  },
]);