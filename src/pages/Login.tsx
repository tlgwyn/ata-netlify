import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const success = await login(email, password);
    if (success) {
      navigate('/');
    } else {
      setError('Invalid email or password');
    }
  };

  const testAccounts = [
    { email: 'admin@atatransport.com', password: 'admin123', role: 'Admin/Owner' },
    { email: 'mike.w@email.com', password: 'driver123', role: 'Driver: Mike Wilson' },
    { email: 'sarah.b@email.com', password: 'driver123', role: 'Driver: Sarah Brown' },
    { email: 'tom.g@email.com', password: 'driver123', role: 'Driver: Tom Garcia' },
    { email: 'john.smith@email.com', password: 'client123', role: 'Client: John Smith' },
    { email: 'mary.j@email.com', password: 'client123', role: 'Client: Mary Johnson' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-700 mb-2">All the Above Transportation</h1>
          <p className="text-blue-600 font-medium">Going Above & Beyond</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 shadow-md hover:shadow-lg"
          >
            Sign In
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm font-semibold text-gray-700 mb-3 text-center">Test Accounts</p>
          <div className="space-y-2">
            {testAccounts.map((account, index) => (
              <div key={index} className="bg-gray-50 p-3 rounded-lg text-xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold text-gray-700">{account.role}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(account.email);
                      setPassword(account.password);
                    }}
                    className="text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Use this account
                  </button>
                </div>
                <div className="text-gray-600">
                  <div>{account.email}</div>
                  <div>{account.password}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
