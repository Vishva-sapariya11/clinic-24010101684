// 'use client';

// import { useEffect, useState } from 'react';
// import { useRouter } from 'next/navigation';
// import Router from 'next/router';

// export default function Dashboard() {
//   const router = useRouter();
//   const [user, setUser] = useState<any>(null);
//   const [appointments, setAppointments] = useState<any[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     console.log('Dashboard component mounted');
//     fetchUser();
//   }, []);

//   const fetchUser = async () => {
//     console.log('fetchUser called');
//     try {
//       const res = await fetch('/api/auth/me');
//       console.log('Auth/me response status:', res.status);
//       if (res.ok) {
//         const data = await res.json();
//         console.log('User data:', data);
//         setUser(data.user);
        
//         // Fetch user's appointments
//         const appointmentsRes = await fetch(`/api/appointments?patient_id=${data.user.id}`);
//         if (appointmentsRes.ok) {
//           const appointmentsData = await appointmentsRes.json();
//           setAppointments(appointmentsData.appointments);
//         }
//       } else {
//         console.log('Auth/me failed, redirecting to login');
//         router.push('/login');
//       }
//     } catch (error) {
//       console.error('Failed to fetch user:', error);
//       router.push('/login');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleLogout = async () => {
//     await fetch('/api/auth/logout', { method: 'POST' });
//     router.push('/login');
//     router.refresh();
//   };

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center">
//         <div className="text-lg">Loading...</div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="bg-white shadow">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex justify-between items-center py-6">
//             <div>
//               <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
//               <p className="text-gray-600">Welcome back, {user?.name}!</p>
//             </div>
//             <button
//               onClick={handleLogout}
//               className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md"
//             >
//               Logout
//             </button>
//           </div>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//         <div className="bg-white shadow rounded-lg p-6">
//           <h2 className="text-xl font-semibold mb-4">User Information</h2>
//           <div className="space-y-2">
//             <p><strong>Name:</strong> {user?.name}</p>
//             <p><strong>Email:</strong> {user?.email}</p>
//             <p><strong>Role:</strong> {user?.role}</p>
//             <p><strong>Clinic:</strong> {user?.clinicName}</p>
//             <p><strong>Clinic Code:</strong> {user?.clinicCode}</p>
//           </div>
//         </div>

//         <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
//           <div className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
//             <h3 className="text-lg font-medium text-gray-900">Appointments</h3>
//             <p className="text-3xl font-bold text-blue-600 mt-2">{appointments.length}</p>
//             <button 
//               onClick={() => {
//                 console.log('Navigate to appointments clicked');
//                 router.push('/appointments');
//               }}
//               className="mt-4 text-blue-600 hover:text-blue-800 text-sm font-medium"
//             >
//               Manage Appointments →
//             </button>
//             <div className="mt-2">
//               <a href="/appointments" className="text-blue-600 hover:text-blue-800 text-sm">
//                 Direct Link to Appointments
//               </a>
//             </div>
//           </div>
//           <div className="bg-white shadow rounded-lg p-6">
//             <h3 className="text-lg font-medium text-gray-900">Prescriptions</h3>
//             <p className="text-3xl font-bold text-green-600 mt-2">0</p>
//           </div>
//           <div className="bg-white shadow rounded-lg p-6">
//             <h3 className="text-lg font-medium text-gray-900">Reports</h3>
//             <p className="text-3xl font-bold text-purple-600 mt-2">0</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }



// 'use client';

// import { useEffect, useState } from 'react';
// import { useRouter } from 'next/navigation';

// export default function Dashboard() {
//   const router = useRouter();
//   const [user, setUser] = useState<any>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     async function checkAuth() {
//       try {
//         const res = await fetch('/api/auth/me', { credentials: 'include' });

//         if (!res.ok) {
//           router.replace('/login'); // redirect if unauthorized
//           return;
//         }

//         const data = await res.json();
//         setUser(data.user); // set user to show dashboard
//       } catch {
//         router.replace('/login');
//       } finally {
//         setLoading(false);
//       }
//     }

//     checkAuth();
//   }, [router]);

//   if (loading) {
//     return <div>Loading dashboard...</div>;
//   }

//   if (!user) return null; // just in case

//   return (
//     <div style={{ padding: 20 }}>
//       <h1>Dashboard</h1>
//       <p>Welcome, {user.name}</p>
//       <p>Email: {user.email}</p>
//       <button
//         onClick={async () => {
//           await fetch('/api/auth/logout', { method: 'POST' });
//           router.replace('/login');
//         }}
//       >
//         Logout
//       </button>
//     </div>
//   );
// }


'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In Next.js, localStorage must be accessed inside useEffect 
    // to ensure it only runs on the client side.
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token) {
      router.push('/login');
      return;
    }

    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      loadDashboardData(parsedUser, token);
    }
  }, [router]);

  const loadDashboardData = async (userData: any, token: string) => {
    try {
      if (userData.role === 'PATIENT') {
        const response = await fetch('https://cmsback.samparsh.cloud/appointments/my', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const appointments = await response.json();
          setStats({
            totalAppointments: appointments.length,
            upcomingAppointments: appointments.filter((a: any) => a.status === 'SCHEDULED').length,
            completedAppointments: appointments.filter((a: any) => a.status === 'COMPLETED').length
          });
        } else {
          throw new Error('API failed');
        }
      } else if (userData.role === 'ADMIN') {
        const usersResponse = await fetch('https://cmsback.samparsh.cloud/admin/users', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (usersResponse.ok) {
          const users = await usersResponse.json();
          setStats({
            totalUsers: users.length,
            doctors: users.filter((u: any) => u.role === 'DOCTOR').length,
            patients: users.filter((u: any) => u.role === 'PATIENT').length,
            receptionists: users.filter((u: any) => u.role === 'RECEPTIONIST').length
          });
        } else {
          throw new Error('API failed');
        }
      }
    } catch (error) {
      console.log('Using demo data');
      setDemoStats(userData.role);
    } finally {
      setLoading(false);
    }
  };

  const setDemoStats = (role: string) => {
    const demos: Record<string, any> = {
      PATIENT: { totalAppointments: 12, upcomingAppointments: 3, completedAppointments: 9 },
      DOCTOR: { todayAppointments: 8, completedToday: 3, pendingToday: 5 },
      RECEPTIONIST: { totalQueue: 15, waiting: 8, inProgress: 4, completed: 3 },
      ADMIN: { totalUsers: 156, doctors: 12, patients: 120, receptionists: 24 }
    };
    setStats(demos[role] || {});
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const getWelcomeMessage = () => {
    if (!user) return 'Welcome!';
    switch (user.role) {
      case 'PATIENT': return `Welcome back, ${user.name}!`;
      case 'DOCTOR': return `Dr. ${user.name}'s Clinic`;
      case 'ADMIN': return `Admin Dashboard`;
      default: return `Welcome, ${user.name}`;
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{getWelcomeMessage()}</h1>
          <p style={styles.subtitle}>
            {user?.role} • {new Date().toLocaleDateString()}
          </p>
        </div>
        <div style={styles.headerActions}>
          <button onClick={() => router.push('/appointments')} style={styles.navButton}>📅 Appointments</button>
          <button onClick={() => router.push('/queue')} style={styles.navButton}>📋 Queue</button>
          {user?.role === 'ADMIN' && (
            <button onClick={() => router.push('/users')} style={styles.navButton}>👥 Users</button>
          )}
          <button onClick={handleLogout} style={styles.logoutButton}>🚪 Logout</button>
        </div>
      </div>

      <div style={styles.statsGrid}>
        {Object.entries(stats).map(([key, value]) => (
          <div key={key} style={styles.statCard}>
            <div style={styles.statIcon}>
              {key.includes('Appointment') ? '📅' : key.includes('User') ? '👥' : key.includes('Doctor') ? '👨‍⚕️' : '📊'}
            </div>
            <div style={styles.statValue}>{value}</div>
            <div style={styles.statLabel}>{key.replace(/([A-Z])/g, ' $1').trim()}</div>
          </div>
        ))}
      </div>

      <div style={styles.contentSection}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={styles.actionGrid}>
          {user?.role === 'PATIENT' && (
            <>
              <button style={styles.actionButton} onClick={() => router.push('/appointments')}>📅 Book Appointment</button>
              <button style={styles.actionButton} onClick={() => router.push('/prescriptions')}>💊 View Prescriptions</button>
            </>
          )}
          {/* Add other roles similarly using router.push */}
        </div>
      </div>
    </div>
  );
}

// Keeping your original styles object
const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', backgroundColor: '#f8f9fa', padding: '20px', fontFamily: 'sans-serif' },
  loading: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', fontSize: '18px', color: '#666' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap' },
  title: { color: '#333', margin: '0', fontSize: '32px' },
  subtitle: { color: '#666', margin: '5px 0 0 0', fontSize: '16px' },
  headerActions: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
  navButton: { padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' },
  logoutButton: { padding: '10px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' },
  statCard: { backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', textAlign: 'center' },
  statIcon: { fontSize: '48px', marginBottom: '10px' },
  statValue: { fontSize: '36px', fontWeight: 'bold', color: '#007bff', marginBottom: '5px' },
  statLabel: { color: '#666', fontSize: '14px', textTransform: 'capitalize' },
  contentSection: { backgroundColor: 'white', padding: '30px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
  sectionTitle: { color: '#333', margin: '0 0 20px 0', fontSize: '24px' },
  actionGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' },
  actionButton: { padding: '15px', backgroundColor: '#f8f9fa', border: '1px solid #dee2e6', borderRadius: '5px', cursor: 'pointer', textAlign: 'center' }
};