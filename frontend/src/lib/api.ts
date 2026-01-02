import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:4000", // Nest backend
  withCredentials: true,            // send cookies
  headers: {
    "Content-Type": "application/json",
  },
});

// GraphQL helper function
export const graphqlRequest = async (query: string, variables?: any) => {
  const response = await api.post("/graphql", {
    query,
    variables,
  });
  
  if (response.data.errors) {
    throw new Error(response.data.errors[0].message || "GraphQL request failed");
  }
  
  return response.data.data;
};
