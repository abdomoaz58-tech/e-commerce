export interface LoginCredentials {
  email: string;
  password?: string;
}

export interface AuthApiResponse {
  _id: string;
  name: string;
  email: string;
  role: string;
  token: string;
}
