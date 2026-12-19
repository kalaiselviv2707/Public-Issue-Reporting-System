import api from './api';

export async function registerUser({
  name,
  email,
  age,
  phonenumber,
  password,
  role = 'user',
}) {
  const response = await api.post('/register', {
    name: name.trim(),
    email: email.trim(),
    age: Number(age),
    phonenumber: phonenumber.trim(),
    password,
    role: role === 'Admin' ? 'Admin' : 'user',
  });
  return response.data;
}

export async function loginUser({ email, password }) {
  const response = await api.post('/login', {
    email: email.trim(),
    password,
  });

  // Backend returns HTTP 200 even for "User Not Found" / "Incorrect Password"
  const token = response.data?.Token;
  if (!token) {
    const message = response.data?.message || 'Invalid credentials.';
    const authError = new Error(message);
    authError.response = {
      status: 401,
      data: { message },
    };
    throw authError;
  }

  return {
    token,
    message: response.data?.message || 'User Login Successful',
  };
}
