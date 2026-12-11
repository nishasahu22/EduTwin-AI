//
//import axios from "axios";
//
//const api = axios.create({
//  baseURL: "http://localhost:8080/api",
//  headers: {
//    "Content-Type": "application/json",
//  },
//});
//
//export default api;



import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach JWT token to API requests
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("jwtToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
