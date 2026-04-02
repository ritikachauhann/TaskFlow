// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// export default function Login() {
//   const [email,    setEmail]    = useState('admin@taskflow.com');
//   const [password, setPassword] = useState('Admin@123');
//   const [error,    setError]    = useState('');
//   const [loading,  setLoading]  = useState(false);
//   const { login } = useAuth();
//   const navigate  = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');
//     setLoading(true);
//     try {
//       const response = await fetch('http://localhost:4000/graphql', {
//         method:  'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           query: `
//             mutation {
//               login(input: { email: "${email}", password: "${password}" }) {
//                 accessToken
//                 refreshToken
//                 user { id name email role }
//               }
//             }
//           `
//         })
//       });
//       const result = await response.json();
//       if (result.errors) {
//         setError(result.errors[0].message);
//         setLoading(false);
//         return;
//       }
//       login(result.data.login);
//       navigate('/');
//     } catch (err) {
//       setError('Cannot connect to server. Make sure backend is running on port 4000.');
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="login-page">
//       <div className="login-card">
//         <div className="login-logo">
//           <div className="logo-mark">TF</div>
//           <h1>TaskFlow</h1>
//         </div>
//         <p className="login-sub">Sign in to your workspace</p>

//         {error && <div className="error-box">{error}</div>}

//         <form onSubmit={handleSubmit}>
//           <div className="form-group">
//             <label>Email</label>
//             <input
//               type="email" value={email}
//               onChange={e => setEmail(e.target.value)}
//               placeholder="admin@taskflow.com"
//               required
//             />
//           </div>
//           <div className="form-group">
//             <label>Password</label>
//             <input
//               type="password" value={password}
//               onChange={e => setPassword(e.target.value)}
//               placeholder="••••••••"
//               required
//             />
//           </div>
//           <button type="submit" className="btn-primary full-width" disabled={loading}>
//             {loading ? 'Signing in...' : 'Sign In'}
//           </button>
//         </form>

//         <div className="login-hint">
//           <p>Demo accounts:</p>
//           <p>admin@taskflow.com / Admin@123</p>
//           <p>pm@taskflow.com / Admin@123</p>
//         </div>
//       </div>
//     </div>
//   );
// }









import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('admin@taskflow.com');
  const [password, setPassword] = useState('Admin@123');
  const [role,     setRole]     = useState('team_member');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const query = isRegister
      ? `mutation {
          register(input: {
            name: "${name}"
            email: "${email}"
            password: "${password}"
            role: ${role}
          }) {
            accessToken
            refreshToken
            user { id name email role }
          }
        }`
      : `mutation {
          login(input: {
            email: "${email}"
            password: "${password}"
          }) {
            accessToken
            refreshToken
            user { id name email role }
          }
        }`;

    try {
      const response = await fetch('http://localhost:4000/graphql', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ query })
      });
      const result = await response.json();
      if (result.errors) {
        setError(result.errors[0].message);
        setLoading(false);
        return;
      }
      const data = isRegister ? result.data.register : result.data.login;
      login(data);
      navigate('/');
    } catch (err) {
      setError('Cannot connect to server. Make sure backend is running on port 4000.');
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-mark">TF</div>
          <h1>TaskFlow</h1>
        </div>
        <p className="login-sub">
          {isRegister ? 'Create a new account' : 'Sign in to your workspace'}
        </p>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text" value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Name"
                required
              />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input
              type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="email@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {isRegister && (
            <div className="form-group">
              <label>Role</label>
              <select value={role} onChange={e => setRole(e.target.value)}>
                <option value="team_member">Team Member</option>
                <option value="project_manager">Project Manager</option>
              </select>
            </div>
          )}
          <button type="submit" className="btn-primary full-width" disabled={loading}>
            {loading ? (isRegister ? 'Creating account...' : 'Signing in...') : (isRegister ? 'Create Account' : 'Sign In')}
          </button>
        </form>

        <div className="login-switch">
          {isRegister ? (
            <p>Already have an account? <span onClick={() => { setIsRegister(false); setError(''); }}>Sign In</span></p>
          ) : (
            <p>New user? <span onClick={() => { setIsRegister(true); setEmail(''); setPassword(''); setError(''); }}>Create Account</span></p>
          )}
        </div>

        {!isRegister && (
          <div className="login-hint">
            <p>Demo accounts:</p>
            <p>admin@taskflow.com / Admin@123</p>
            <p>pm@taskflow.com / Admin@123</p>
          </div>
        )}
      </div>
    </div>
  );
}