import { configureStore } from "@reduxjs/toolkit";
import authorReducer from "./slice/authorSlice";
import authReducer from "./slice/loginSlice";

const store = configureStore({
  reducer: {
    authors: authorReducer,
    auth: authReducer,
  },
});

export default store;
