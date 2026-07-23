export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phones?: string[];
  addresses?: string[];
  isActive: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}
