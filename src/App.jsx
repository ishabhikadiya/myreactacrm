import { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, Navigate } from "react-router-dom";
import './App.css';
import LoginForm from './views/LoginForm/LoginForm';
import Lead from './views/Lead/Lead';
import Products from './views/Products/Products';
import Dashboard from './views/Dashboard/Dashboard';
import Analytics from './views/Analytics/Analytics';
import Settings from './views/Settings/Settings';
import FollowUps from './views/FollowUps/FollowUps';
import Leaderboard from './views/Leaderboard/Leaderboard';
import AppLayout from './components/Layout/AppLayout';
import LostLead from './views/LostLead/LostLead';
import Meeting from './views/Meeting/Meeting';
import Staff from './views/Staff/Staff';
import Workers from './views/Workers/Workers';
import FactorySupervisor from './views/FactorySupervisor/FactorySupervisor';
import SalesManagement from './views/SalesManagement/SalesManagement';
import Profile from './views/Profile/Profile';
import Invoices from './views/Invoices/Invoices';
import { canAccess, getActiveUser, getHomeRoute } from './utils/permissions';

function App() {
  const navigate = useNavigate();
  const API_URL = 'http://localhost:7000';

  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(''), 2500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  function showToast(message) {
    setToastMessage(message);
  }

  //main application state
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      return JSON.parse(savedUser);
    }
    return { userid: '', password: '', role: '' };
  });

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('users');
    if (saved) {
      return JSON.parse(saved);
    }
    return [];
  });

  const [leads, setLeads] = useState(() => {
    const saved = localStorage.getItem('leads');
    if (saved) {
      return JSON.parse(saved);
    }
    return [];
  });

  const [followUps, setFollowUps] = useState(() => {
    const saved = localStorage.getItem('followUps');
    if (saved) {
      return JSON.parse(saved);
    }
    return [];
  });

  const [products, setProducts] = useState([]);

  const [meetings, setMeetings] = useState(() => {
    const saved = localStorage.getItem('meetings');
    if (saved) {
      return JSON.parse(saved);
    }
    return [];
  });

  const [staff, setStaff] = useState(() => {
    const saved = localStorage.getItem('staffs');
    if (saved) {
      return JSON.parse(saved);
    }
    return [];
  });

  const [invoices, setInvoices] = useState(() => {
    const saved = localStorage.getItem('invoices');
    if (saved) {
      return JSON.parse(saved);
    }
    return [];
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch data from backend json-server
  async function loadData() {

    setLoading(true);
    setError('');

    try {
      const leadsRes = await fetch(`${API_URL}/leads`);
      if (leadsRes.ok) {
        const leadData = await leadsRes.json();
        setLeads(leadData);
        localStorage.setItem('leads', JSON.stringify(leadData));

        // Gather all followups from every lead object
        const allFollowUps = leadData.flatMap((l) => (Array.isArray(l.followUps) ? l.followUps : []));
        setFollowUps(allFollowUps);
        localStorage.setItem('followUps', JSON.stringify(allFollowUps));
      } else {

        throw new Error(`Failed to load leads (${leadsRes.status})`);
      }

      const staffRes = await fetch(`${API_URL}/staff`);
      if (staffRes.ok) {
        const staffData = await staffRes.json();
        const normalizedStaff = Array.isArray(staffData) ? staffData : [];
        setStaff(normalizedStaff);
        localStorage.setItem('staffs', JSON.stringify(normalizedStaff));
      } else {
        throw new Error(`Failed to load staffs (${staffRes.status})`);
      }

      const productRes = await fetch(`${API_URL}/products`);
      if (productRes.ok) {
        const productData = await productRes.json();
        setProducts(Array.isArray(productData) ? productData : []);
      } else {
        throw new Error(`Failed to load products (${productRes.status})`);
      }

      const meetingsRes = await fetch(`${API_URL}/meetings`);
      if (meetingsRes.ok) {
        const meetingData = await meetingsRes.json();
        setMeetings(Array.isArray(meetingData) ? meetingData : []);
      } else {
        throw new Error(`Failed to load meetings (${meetingsRes.status})`);
      }

      const invoicesRes = await fetch(`${API_URL}/invoices`);
      if (invoicesRes.ok) {
        const invoiceData = await invoicesRes.json();
        const normalizedInvoices = Array.isArray(invoiceData) ? invoiceData : [];
        setInvoices(normalizedInvoices);
        localStorage.setItem('invoices', JSON.stringify(normalizedInvoices));
      }

      const usersRes = await fetch(`${API_URL}/users`);
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        const normalizedUsers = Array.isArray(usersData) ? usersData : [];
        setUsers(normalizedUsers);
        localStorage.setItem('users', JSON.stringify(normalizedUsers));

        const loggedUser = getActiveUser(currentUser);
        const loggedKey = (loggedUser?.email || loggedUser?.userid || '').trim().toLowerCase();
        if (loggedKey) {
          const matchedUser = normalizedUsers.find(
            (u) => (u.email || u.userid || '').trim().toLowerCase() === loggedKey
          );
          if (matchedUser) {
            setCurrentUser(matchedUser);
            localStorage.setItem('currentUser', JSON.stringify(matchedUser));
          }
        }
      }


    } catch (err) {
      console.error('Error loading data from json-server:', err);
      setError(err.message || 'Failed to connect to json-server on port 8000');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function postUsers(newUser) {

    const res = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    });

    if (res.ok) {
      const updatedUsers = [...users, newUser];
      setUsers(updatedUsers);
      localStorage.setItem('users', JSON.stringify(updatedUsers));
    }

    return res;
  }

  // Handle login or register user successfully
  function onLoginSuccess(user) {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  // handler to add a new lead
  async function handleAddLead(newLead) {
    const updatedLeads = [...leads, newLead];
    setLeads(updatedLeads);
    localStorage.setItem('leads', JSON.stringify(updatedLeads));

    try {
      await fetch(`${API_URL}/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newLead),
      });
    } catch (error) {
      console.warn('Backend server not reachable, saved in localStorage only:', error);
    }
  }

  //handle to edit existing lead
  async function handleEditLead(updatedLead) {
    const updatedLeads = leads.map((lead) => (lead.id === updatedLead.id ? updatedLead : lead));
    setLeads(updatedLeads);
    localStorage.setItem('leads', JSON.stringify(updatedLeads));

    try {
      await fetch(`${API_URL}/leads/${updatedLead.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedLead),
      });
    } catch (error) {
      console.warn('Backend server not reachable, updated in localStorage only:', error);
    }
  }

  // Handler to delete a lead
  async function handleDeleteLead(id) {
    const updatedLeads = leads.filter((lead) => lead.id !== id);
    setLeads(updatedLeads);
    localStorage.setItem('leads', JSON.stringify(updatedLeads));

    try {
      await fetch(`${API_URL}/leads/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.warn('Backend server not reachable, deleted from localStorage only:', error);
    }
  };

  // Handle adding a follow-up under its respective lead object
  async function handleAddFollowUpSuccess(newFollowUp) {
    const targetLead = leads.find(
      (l) =>
        l.id == newFollowUp.leadId ||
        (l.name && newFollowUp.leadName && l.name.trim().toLowerCase() === newFollowUp.leadName.trim().toLowerCase())
    );

    if (targetLead) {
      const existingFollowUps = targetLead.followUps || [];
      const updatedLeadFollowUps = [...existingFollowUps, newFollowUp];
      const updatedLead = { ...targetLead, followUps: updatedLeadFollowUps };

      const updatedLeads = leads.map((l) => (l.id === targetLead.id ? updatedLead : l));
      setLeads(updatedLeads);
      localStorage.setItem('leads', JSON.stringify(updatedLeads));

      const allFollowUps = updatedLeads.flatMap((l) => (Array.isArray(l.followUps) ? l.followUps : []));

      setFollowUps(allFollowUps);
      localStorage.setItem('followUps', JSON.stringify(allFollowUps));

      try {
        await fetch(`${API_URL}/leads/${targetLead.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ followUps: updatedLeadFollowUps }),
        });
      } catch (error) {
        console.warn('Backend server not reachable, saved in localStorage only:', error);
      }
    } else {
      setFollowUps((prev) => {
        const updated = [...prev, newFollowUp];
        localStorage.setItem('followUps', JSON.stringify(updated));
        return updated;
      });
    }
  }

  // Handle deleting a follow-up from its lead object
  async function handleDeleteFollowUp(id) {
    const targetLead = leads.find(
      (l) => l.followUps && l.followUps.some((f) => f.id == id)
    );

    if (targetLead) {
      const updatedLeadFollowUps = (targetLead.followUps || []).filter((f) => f.id != id);
      const updatedLead = { ...targetLead, followUps: updatedLeadFollowUps };

      const updatedLeads = leads.map((l) => (l.id === targetLead.id ? updatedLead : l));
      setLeads(updatedLeads);
      localStorage.setItem('leads', JSON.stringify(updatedLeads));

      const allFollowUps = updatedLeads.flatMap((l) => (Array.isArray(l.followUps) ? l.followUps : []));
      setFollowUps(allFollowUps);
      localStorage.setItem('followUps', JSON.stringify(allFollowUps));

      try {
        await fetch(`${API_URL}/leads/${targetLead.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ followUps: updatedLeadFollowUps }),
        });
      } catch (error) {
        console.warn('Backend server not reachable, deleted from localStorage only:', error);
      }
    } else {
      setFollowUps((prev) => {
        const updated = prev.filter((f) => f.id != id);
        localStorage.setItem('followUps', JSON.stringify(updated));
        return updated;
      });
    }
  }

  // Handle editing a follow-up under its lead object
  async function handleEditFollowUpSuccess(updatedFollowUp) {
    const targetLead = leads.find(
      (l) =>
        l.id == updatedFollowUp.leadId ||
        (l.followUps && l.followUps.some((f) => f.id == updatedFollowUp.id))
    );

    if (targetLead) {
      const existingFollowUps = targetLead.followUps || [];
      const updatedLeadFollowUps = existingFollowUps.map((f) =>
        f.id == updatedFollowUp.id ? updatedFollowUp : f
      );
      const updatedLead = { ...targetLead, followUps: updatedLeadFollowUps };

      const updatedLeads = leads.map((l) => (l.id === targetLead.id ? updatedLead : l));
      setLeads(updatedLeads);
      localStorage.setItem('leads', JSON.stringify(updatedLeads));

      const allFollowUps = updatedLeads.flatMap((l) => (Array.isArray(l.followUps) ? l.followUps : []));
      setFollowUps(allFollowUps);
      localStorage.setItem('followUps', JSON.stringify(allFollowUps));

      try {
        await fetch(`${API_URL}/leads/${targetLead.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ followUps: updatedLeadFollowUps }),
        });
      } catch (error) {
        console.warn('Backend server not reachable, updated in localStorage only:', error);
      }
    } else {
      setFollowUps((prev) => {
        const updated = prev.map((f) => (f.id == updatedFollowUp.id ? updatedFollowUp : f));
        localStorage.setItem('followUps', JSON.stringify(updated));
        return updated;
      });
    }
  }

  //handle meeting
  async function onAddMeeting(meeting) {
    const updatedMeetings = [...meetings, meeting];
    setMeetings(updatedMeetings);
    localStorage.setItem('meetings', JSON.stringify(updatedMeetings));

    try {
      await fetch(`${API_URL}/meetings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(meeting),
      });
    } catch (error) {
      console.warn('Backend server not reachable, added in localStorage only', error)
    }

  }

  //handle staff

  async function handleStaffSave(newStaff) {
    const activeUser = getActiveUser(currentUser);
    const matchedStaff = staff.find(
      (s) => `${s.staffId}-${s.staffName}`.toLowerCase() === (activeUser?.userid || '').toLowerCase()
    );
    const createdBy =
      matchedStaff?.staffName ||
      activeUser?.userid ||
      activeUser?.email ||
      'Owner';
    const staffWithCreator = {
      ...newStaff,
      createdBy: newStaff.createdBy || createdBy,
    };

    const updatedStaff = [...staff, staffWithCreator];
    setStaff(updatedStaff);
    localStorage.setItem('staffs', JSON.stringify(updatedStaff));

    try {
      const res = await fetch(`${API_URL}/staff`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(staffWithCreator),
      });

      if (res.ok) {
        const savedStaff = await res.json();
        setStaff((prev) => {
          const synced = prev.map((s) => (s.id === staffWithCreator.id ? savedStaff : s));
          localStorage.setItem('staffs', JSON.stringify(synced));
          return synced;
        });
      }
    } catch (error) {
      console.warn('Backend server not reachable, added in localStorage only', error);
    }
  }

  async function handleUpdateStaff(updatedStaff) {
    const updatedStaffs = staff.map((staff) => (staff.id === updatedStaff.id ? updatedStaff : staff));
    setStaff(updatedStaffs);
    localStorage.setItem('staffs', JSON.stringify(updatedStaffs));
    try {
      await fetch(`${API_URL}/staff/${updatedStaff.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedStaff),
      });
    } catch (error) {
      console.warn('Backend server not reachable, updated in localStorage only', error)
    }
  }

  async function handleStaffDelete(id) {
    const updatedStaffs = staff.filter((s) => s.id !== id);
    setStaff(updatedStaffs);
    localStorage.setItem('staffs', JSON.stringify(updatedStaffs));
    try {
      await fetch(`${API_URL}/staff/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.warn('Backend server not reachable, deleted in localStorage only', error);
    }
  }

  async function handleAddInvoice(newInvoice) {
    const updatedInvoices = [...invoices, newInvoice];
    setInvoices(updatedInvoices);
    localStorage.setItem('invoices', JSON.stringify(updatedInvoices));

    try {
      const res = await fetch(`${API_URL}/invoices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInvoice),
      });

      if (res.ok) {
        const savedInvoice = await res.json();
        setInvoices((prev) => {
          const synced = prev.map((inv) =>
            inv.id === newInvoice.id ? savedInvoice : inv
          );
          localStorage.setItem('invoices', JSON.stringify(synced));
          return synced;
        });
      }
    } catch (error) {
      console.warn('Backend server not reachable, saved in localStorage only:', error);
    }
  }

  async function handleUpdateInvoice(updatedInvoice) {
    const updatedInvoices = invoices.map((inv) =>
      inv.id === updatedInvoice.id ? updatedInvoice : inv
    );
    setInvoices(updatedInvoices);
    localStorage.setItem('invoices', JSON.stringify(updatedInvoices));

    try {
      await fetch(`${API_URL}/invoices/${updatedInvoice.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedInvoice),
      });
    } catch (error) {
      console.warn('Backend server not reachable, updated in localStorage only:', error);
    }
  }

  async function handleDeleteInvoice(id) {
    const updatedInvoices = invoices.filter((inv) => inv.id !== id);
    setInvoices(updatedInvoices);
    localStorage.setItem('invoices', JSON.stringify(updatedInvoices));

    try {
      await fetch(`${API_URL}/invoices/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.warn('Backend server not reachable, deleted from localStorage only:', error);
    }
  }

  // Handler for user logout
  function handleLogout() {
    setCurrentUser({
      id: Date.now(),
      userid: '',
      password: '',
    });
    localStorage.removeItem('currentUser');
    navigate('/');
  }

  const userRole = getActiveUser(currentUser)?.role || '';
  const homeRoute = getHomeRoute(userRole);

  // Only render routes the logged-in user has permission for
  function renderProtected(path, page) {
    if (!canAccess(userRole, path)) {
      return <Navigate to={homeRoute} replace />;
    }
    return (
      <AppLayout
        currentUser={currentUser}
        onLogout={handleLogout}
        leadsCount={leads.length}
        staff={staff}
        onAddLead={handleAddLead}
        onAddStaff={handleStaffSave}
      >
        {page}
      </AppLayout>
    );
  }

  return (
    <>
      {toastMessage && (
        <div className="app-toast" role="status">
          {toastMessage}
        </div>
      )}
      <Routes>
        <Route
          path="/"
          element={
            <LoginForm
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              postUsers={postUsers}
              onLoginSuccess={onLoginSuccess}
              navigate={navigate}
              showToast={showToast}
              API_URL={API_URL}
            />
          }
        />
        <Route
          path="/dashboard"
          element={renderProtected(
            '/dashboard',
            <Dashboard
              currentUser={currentUser}
              handleLogout={handleLogout}
              navigate={navigate}
              leads={leads}
              setLeads={setLeads}
              followUps={followUps}
              meetings={meetings}
              products={products}
              handleAddLead={handleAddLead}
            />
          )}
        />
        <Route
          path="/dashbord"
          element={<Navigate to={homeRoute} replace />}
        />
        <Route
          path="/leads"
          element={renderProtected(
            '/leads',
            <Lead
              leads={leads}
              setLeads={setLeads}
              handleAddLead={handleAddLead}
              handleDeleteLead={handleDeleteLead}
              handleEditLead={handleEditLead}
              loading={loading}
              error={error}
              onRetry={loadData}
              followUps={followUps}
              onAddFollowUp={handleAddFollowUpSuccess}
              onAddMeeting={onAddMeeting}
              staff={staff}
            />
          )}
        />
        <Route
          path="/follow-ups"
          element={renderProtected(
            '/follow-ups',
            <FollowUps
              followUps={followUps}
              setFollowUps={setFollowUps}
              handleEditFollowUpSuccess={handleEditFollowUpSuccess}
              handleDeleteFollowUp={handleDeleteFollowUp}
              leads={leads}
            />
          )}
        />
        <Route
          path="/meeting"
          element={renderProtected('/meeting', <Meeting meetings={meetings} />)}
        />
        <Route
          path="/meetings"
          element={<Navigate to="/meeting" replace />}
        />
        <Route
          path="/LostLead"
          element={renderProtected(
            '/LostLead',
            <LostLead leads={leads} handleEditLead={handleEditLead} />
          )}
        />
        <Route
          path="/products"
          element={renderProtected('/products', <Products products={products} API_URL={API_URL} />)}
        />
        <Route
          path="/analytics"
          element={renderProtected('/analytics', <Analytics leads={leads} />)}
        />
        <Route
          path="/invoices"
          element={renderProtected(
            '/invoices',
            <Invoices
              invoices={invoices}
              leads={leads}
              handleAddInvoice={handleAddInvoice}
              handleUpdateInvoice={handleUpdateInvoice}
              handleDeleteInvoice={handleDeleteInvoice}
            />
          )}
        />
        <Route
          path="/leaderboard"
          element={renderProtected('/leaderboard', <Leaderboard leads={leads} />)}
        />
        <Route
          path="/settings"
          element={renderProtected(
            '/settings',
            <Settings
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              users={users}
              setUsers={setUsers}
              API_URL={API_URL}
            />
          )}
        />
        <Route
          path="/profile"
          element={renderProtected(
            '/profile',
            <Profile
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              users={users}
              setUsers={setUsers}
              onLogout={handleLogout}
              API_URL={API_URL}
            />
          )}
        />
        <Route
          path="/all-staff"
          element={renderProtected(
            '/all-staff',
            <Staff
              staff={staff}
              setStaff={setStaff}
              handleStaffSave={handleStaffSave}
              handleUpdateStaff={handleUpdateStaff}
              handleStaffDelete={handleStaffDelete}
              postUsers={postUsers}
            />
          )}
        />
        <Route
          path="/workers"
          element={renderProtected(
            '/workers',
            <Workers
              staff={staff}
              handleStaffSave={handleStaffSave}
              handleUpdateStaff={handleUpdateStaff}
              handleStaffDelete={handleStaffDelete}
            />
          )}
        />
        <Route
          path="/factory-supervisor"
          element={renderProtected(
            '/factory-supervisor',
            <FactorySupervisor
              staff={staff}
              handleStaffSave={handleStaffSave}
              handleUpdateStaff={handleUpdateStaff}
              handleStaffDelete={handleStaffDelete}
            />
          )}
        />
        <Route
          path="/sales-management"
          element={renderProtected(
            '/sales-management',
            <SalesManagement
              staff={staff}
              handleStaffSave={handleStaffSave}
              handleUpdateStaff={handleUpdateStaff}
              handleStaffDelete={handleStaffDelete}
            />
          )}
        />
      </Routes>
    </>
  );
}

export default App;
