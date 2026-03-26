import { createBrowserRouter, RouterProvider } from "react-router-dom";
import BookDetail from "./components/BookDetail";
import Homepage from "./components/Homepage";

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      element: <Homepage />,
    },
    {
      path: "/book/:id",
      element: <BookDetail />,
    },
  ]);

  return <RouterProvider router={router} />;
} 

export default App;
