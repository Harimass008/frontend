import NotFound from "../components/NotFound";
import userRoutes from "./UserRoutes";
import adminRoutes from "./AdminRoutes";

const appRoutes = [
  ...userRoutes,
  ...adminRoutes,
  { path: "*", element: <NotFound /> },
];

export default appRoutes;
