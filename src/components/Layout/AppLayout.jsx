import { useState } from 'react';
import Sidebar from '../Sidebar/Sidebar';
import Navbar from '../Navbar/Navbar';
import UserProfileModal from '../UserProfileModal/UserProfileModal';
import Leadmodal from '../Leadmodal/Leadmodal';
import StaffModal from '../StaffModal/StaffModal';
import './AppLayout.css';

function AppLayout({
  children,
  currentUser,
  onLogout,
  leadsCount,
  staff = [],
  onAddLead,
  onAddStaff,
}) {
  const [profileOrigin, setProfileOrigin] = useState(null);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);

  return (
    <div className="app-layout-root">
      <Sidebar
        currentUser={currentUser}
        onLogout={onLogout}
        leadsCount={leadsCount}
        onProfileClick={() => setProfileOrigin('sidebar')}
      />
      <div className="app-layout-content-wrapper">
        <Navbar
          currentUser={currentUser}
          onLogout={onLogout}
          onProfileClick={() => setProfileOrigin('navbar')}
          onAddLeadClick={() => setIsAddLeadOpen(true)}
          onAddStaffClick={() => setIsAddStaffOpen(true)}
        />
        <main className="app-layout-main">
          {children}
        </main>
      </div>

      <UserProfileModal
        isOpen={Boolean(profileOrigin)}
        anchor={profileOrigin}
        onClose={() => setProfileOrigin(null)}
        currentUser={currentUser}
        onLogout={onLogout}
      />

      {isAddLeadOpen && (
        <Leadmodal
          isFormOpen={true}
          isAddOpen={isAddLeadOpen}
          onClose={() => setIsAddLeadOpen(false)}
          onLeadSuccessAdd={(leadData) => {
            if (onAddLead) {
              onAddLead({ id: Date.now().toString(), ...leadData });
            }
          }}
          staff={staff}
        />
      )}

      <StaffModal
        isOpen={isAddStaffOpen}
        isAddOpen={isAddStaffOpen}
        isEditOpen={false}
        modalTitle="Staff"
        onClose={() => setIsAddStaffOpen(false)}
        onStaffAdd={onAddStaff}
      />
    </div>
  );
}

export default AppLayout;
