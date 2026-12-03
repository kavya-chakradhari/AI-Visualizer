/**
 * Domain types (local copy of the backend contract) plus frontend-specific UI contracts.
 */
export * from "./user.js";
export * from "./data.js";
export * from "./dashboard.js";
export * from "./command.js";
export * from "./api.js";
export * from "./reducer.js";
export * from "./ai.js";


export interface UiThemeState {
  theme: "light" | "dark";
  sidebarOpen: boolean;
  activeTab: "canvas" | "chat" | "editor";
}
