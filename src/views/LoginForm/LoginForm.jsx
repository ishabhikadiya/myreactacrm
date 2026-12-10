import { useEffect, useState } from 'react';
import { getHomeRoute } from '../../utils/permissions';
import './LoginForm.css';

function LoginForm({ currentUser, setCurrentUser, postUsers, onLoginSuccess, navigate, showToast, API_URL = 'http://localhost:7000' }) {
  const [isRegister, setIsRegister] = useState(false);
  const [existingOwner, setExistingOwner] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    async function checkUsers() {
      try {
        const res = await fetch(`${API_URL}/users`);
        if (!res.ok) return;

        const users = await res.json();
        setUsers(users);
        setExistingOwner(users.find((u) => u.role === 'owner') || null);
      } catch {
        // Server not running
      }
    }

    checkUsers();
  }, [API_URL]);

  function handleChange(e) {
    setCurrentUser({
      ...currentUser,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const userToSave = {
      id: Date.now().toString(),
      ...currentUser,
    };

    try {

      const currentUserUserId = (currentUser.userid || '').trim().toLowerCase();

      const existingUser = users.find(
        (user) =>
          (user.userid || '').trim().toLowerCase() === currentUserUserId
      );

      const owner = users.find(
        (user) => user.role === 'owner'
      );

      if (isRegister) {
        if (owner) {
          alert('Please contact the Owner to create your account');
          return;
        }

        if (existingUser) {
          alert('User Id already registered! Please sign in.');
          setIsRegister(false);
          return;
        }

        // FIRST USER BECOMES OWNER
        userToSave.role = users.length === 0 ? 'owner' : currentUser.role;

        const registerresponse = postUsers(userToSave);
        console.log(registerresponse);

        if (registerresponse.ok) {
          const userSaveToLocalstorage = await registerresponse.json();
          if (onLoginSuccess) {
            onLoginSuccess(userSaveToLocalstorage);
          }
          if (showToast) {
            showToast("User Registered/Login successfully!");
          }
          navigate(getHomeRoute(userSaveToLocalstorage.role));
        }
      } else {
        if (existingUser && existingUser.password === currentUser.password) {
          if (onLoginSuccess) {
            onLoginSuccess(existingUser);
          }
          if (showToast) {
            showToast("Login Successfully");
          }
          navigate(getHomeRoute(existingUser.role));
        } else {
          alert(existingUser ? "Invalid Password" : "Invalid User Id");
          return;
        }
      }
    } catch {
      // Local fallback if json-server is not running
      if (isRegister) {
        if (onLoginSuccess) {
          onLoginSuccess(userToSave);
        }
        if (showToast) {
          showToast("Registered successfully (offline mode)!");
        }
        navigate(getHomeRoute(userToSave.role));
      } else {
        if (onLoginSuccess) {
          onLoginSuccess(userToSave);
        }
        if (showToast) {
          showToast("Login completed!");
        }
        navigate(getHomeRoute(userToSave.role));
      }
    }

    // Reset form
    setCurrentUser({
      userid: '',
      password: '',
      role: '',
    });
  }

  const handleOnClick = () => {
    setIsRegister(!isRegister);
  };

  const handleFillDemoClick = () => {
    setCurrentUser({
      userid:'isha-101',
      password: 'isha',
      ...(isRegister ? { role: 'Sales Executive' } : {}),
    });
  };

  return (
    <div className="page-container">
      <div className="form-card">
        <h2>{isRegister ? 'Register' : 'Sign In'}</h2>
        <p className="subtitle">
          {isRegister ? 'Create a new account' : 'Sign in to access your dashboard'}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="userid">User Id</label>
            <input
              type="userid"
              id="userid"
              name="userid"
              value={currentUser.userid}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={currentUser.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="demo-wrapper">
            <button
              type="button"
              className="demo-fill-btn fill-demo-btn"
              onClick={handleFillDemoClick}
              title="Auto-fill demo credentials"
            >
              <span className="demo-btn-icon">⚡</span>
              <span>Fill Demo Credentials</span>
            </button>
          </div>

          <button type="submit" className="submit-btn">
            {isRegister ? 'Register' : 'Sign In'}
          </button>
        </form>

        {!existingOwner && (
          <p className="auth-switch">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button className="switch-btn" type="button" onClick={handleOnClick}>
              {isRegister ? 'Sign In' : 'Register Now'}
            </button>
          </p>
        )}

      </div>
    </div>
  );
}

export default LoginForm;
