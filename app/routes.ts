import {
  type RouteConfig,
  route,
  index,
} from "@react-router/dev/routes";

export default [
  index("./routes/login.tsx"), 
  route("analytics", "./routes/analytics.tsx"),
  route("*", "./routes/not-found.tsx"),
] satisfies RouteConfig;
