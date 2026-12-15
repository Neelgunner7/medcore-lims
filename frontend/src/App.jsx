import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API = 'http://localhost:8080/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [isRegistering, setIsRegistering] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('patient@test.com');
  const [password, setPassword] = useState('1234');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [tests, setTests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedTestId, setSelectedTestId] = useState('');
  const [bookingDate, setBookingDate] = useState('2026-12-20');
  const [resultInputs, setResultInputs] = useState({});

  const [newTest, setNewTest] = useState({
    testCode: '',
    testName: '',
    category: 'Biochemistry',
    price: '',
    unit: '',
    minNormal: '',
    maxNormal: '',
  });

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    const testsRes = await axios.get(`${API}/tests`);
    setTests(testsRes.data);
    if (testsRes.data.length > 0 && !selectedTestId) {
      setSelectedTestId(testsRes.data[0].testId);
    }

    // Patients fetch only their own bookings; Technicians & Admins fetch all
    const bookingsUrl =
      user.role === 'PATIENT'
        ? `${API}/bookings?patientName=${encodeURIComponent(user.fullName)}`
        : `${API}/bookings`;

    const bookingsRes = await axios.get(bookingsUrl);
    setBookings(bookingsRes.data);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (isRegistering) {
        if (password !== confirmPassword) {
          return alert('Passwords do not match!');
        }
        await axios.post(`${API}/register`, { fullName, email, password });
        alert('Registration successful! Please sign in with your new email and password.');
        setIsRegistering(false);
        setPassword('');
        setConfirmPassword('');
      } else {
        const res = await axios.post(`${API}/login`, { email, password });
        setUser(res.data);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Authentication failed!');
    }
  };

  const handleBookTest = async (e) => {
    e.preventDefault();
    await axios.post(`${API}/bookings`, {
      patientName: user.fullName,
      testId: selectedTestId,
      bookingDate,
    });
    alert('Diagnostic test booked!');
    fetchData();
  };

  const handleAddTest = async (e) => {
    e.preventDefault();
    await axios.post(`${API}/tests`, {
      ...newTest,
      price: parseFloat(newTest.price),
      minNormal: parseFloat(newTest.minNormal),
      maxNormal: parseFloat(newTest.maxNormal),
    });
    alert('New lab test added to catalog!');
    setNewTest({
      testCode: '',
      testName: '',
      category: 'Biochemistry',
      price: '',
      unit: '',
      minNormal: '',
      maxNormal: '',
    });
    fetchData();
  };

  const handleSaveResult = async (bookingId) => {
    const val = resultInputs[bookingId];
    if (!val) return alert('Please enter a numeric test value first.');

    await axios.put(`${API}/bookings/${bookingId}/result`, {
      observedValue: parseFloat(val),
    });
    fetchData();
  };

  // 1. LOGIN & REGISTRATION SCREEN
  if (!user) {
    return (
      <div className="container" style={{ maxWidth: '440px', marginTop: '60px' }}>
        <div className="login-card">
          <div className="login-banner">
            <h2>🩺 MedCore LIMS Portal</h2>
            <p>
              {isRegistering
                ? 'New Patient Account Registration'
                : 'Diagnostic Laboratory & Patient Management'}
            </p>
          </div>

          <div className="login-body">
            {!isRegistering && (
              <div className="demo-box">
                <strong>Patient:</strong> patient@test.com / 1234<br />
                <strong>Technician:</strong> tech@test.com / 1234<br />
                <strong>Admin:</strong> admin@test.com / 1234
              </div>
            )}

            <form onSubmit={handleAuth}>
              {isRegistering && (
                <>
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g., Neel Bhowmik"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </>
              )}

              <label>Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Minimum 4 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {isRegistering && (
                <>
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </>
              )}

              <button type="submit" style={{ width: '100%', padding: '12px' }}>
                {isRegistering ? 'Create Account' : 'Sign In'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '16px', marginBottom: 0, fontSize: '13px', color: '#475569' }}>
              {isRegistering ? 'Already registered? ' : 'New patient? '}
              <a
                href="#toggle"
                onClick={(e) => {
                  e.preventDefault();
                  setIsRegistering(!isRegistering);
                  setFullName('');
                  setEmail('');
                  setPassword('');
                  setConfirmPassword('');
                }}
                style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}
              >
                {isRegistering ? 'Sign In' : 'Register here'}
              </a>
            </p>
            <div className="author-footer">
              Project developed by <strong>Arkaprabha Bhaumik</strong> • B.Tech CSE
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. AUTHENTICATED DASHBOARD (PATIENT, TECHNICIAN, OR ADMIN)
  return (
    <div>
      <nav className="navbar no-print">
        <strong style={{ fontSize: '18px' }}>MedCore LIMS</strong>
        <div>
          <span>
            {user.fullName} ({user.role})
          </span>
          <button className="secondary" onClick={() => setUser(null)}>
            Logout
          </button>
        </div>
      </nav>

      <div className="container">
        {/* ADMIN ONLY: ADD NEW TEST TO CATALOG */}
        {user.role === 'ADMIN' && (
          <div className="card no-print">
            <h3 style={{ marginTop: 0 }}>Admin: Add New Diagnostic Test</h3>
            <form onSubmit={handleAddTest} className="grid">
              <div>
                <label>Test Code</label>
                <input
                  placeholder="e.g., LFT-01"
                  value={newTest.testCode}
                  onChange={(e) => setNewTest({ ...newTest, testCode: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Test Name</label>
                <input
                  placeholder="e.g., Total Bilirubin"
                  value={newTest.testName}
                  onChange={(e) => setNewTest({ ...newTest, testName: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Category</label>
                <input
                  placeholder="e.g., Liver Panel"
                  value={newTest.category}
                  onChange={(e) => setNewTest({ ...newTest, category: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g., 450"
                  value={newTest.price}
                  onChange={(e) => setNewTest({ ...newTest, price: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Unit</label>
                <input
                  placeholder="e.g., mg/dL"
                  value={newTest.unit}
                  onChange={(e) => setNewTest({ ...newTest, unit: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Min Normal Value</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g., 0.2"
                  value={newTest.minNormal}
                  onChange={(e) => setNewTest({ ...newTest, minNormal: e.target.value })}
                  required
                />
              </div>
              <div>
                <label>Max Normal Value</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g., 1.2"
                  value={newTest.maxNormal}
                  onChange={(e) => setNewTest({ ...newTest, maxNormal: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '14px' }}>
                <button type="submit" style={{ width: '100%' }}>
                  Add Test to Catalog
                </button>
              </div>
            </form>
          </div>
        )}

        {/* PATIENT ONLY: TEST BOOKING FORM */}
        {user.role === 'PATIENT' && (
          <div className="card no-print">
            <h3 style={{ marginTop: 0 }}>Book a Diagnostic Test</h3>
            <form onSubmit={handleBookTest} className="grid">
              <div>
                <label>Select Lab Test</label>
                <select
                  value={selectedTestId}
                  onChange={(e) => setSelectedTestId(e.target.value)}
                >
                  {tests.map((t) => (
                    <option key={t.testId} value={t.testId}>
                      {t.testName} ({t.testCode}) — ₹{t.price}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label>Preferred Date</label>
                <input
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '14px' }}>
                <button type="submit">Confirm Booking</button>
              </div>
            </form>
          </div>
        )}

        {/* SHARED: DIAGNOSTIC REPORTS & WORK QUEUE */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ marginTop: 0 }}>
              {user.role === 'PATIENT'
                ? 'My Diagnostic Reports'
                : user.role === 'ADMIN'
                ? 'All Lab Bookings Overview'
                : 'Technician Result Entry Queue'}
            </h3>
            <button className="no-print" onClick={() => window.print()}>
              Print / Save PDF Report
            </button>
          </div>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Patient</th>
                <th>Test Name</th>
                <th>Date</th>
                <th>Reference Range</th>
                <th>Observed Value</th>
                <th>Flag Status</th>
                {user.role === 'TECHNICIAN' && <th className="no-print">Enter Result</th>}
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: '#64748b' }}>
                    No bookings found yet.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.bookingId}>
                    <td>#{b.bookingId}</td>
                    <td>{b.patientName}</td>
                    <td>{b.labTest.testName}</td>
                    <td>{b.bookingDate}</td>
                    <td>
                      {b.labTest.minNormal} – {b.labTest.maxNormal} {b.labTest.unit}
                    </td>
                    <td>
                      {b.observedValue !== null
                        ? `${b.observedValue} ${b.labTest.unit}`
                        : '—'}
                    </td>
                    <td>
                      <span className={`badge ${b.flagStatus}`}>{b.flagStatus}</span>
                    </td>

                    {user.role === 'TECHNICIAN' && (
                      <td className="no-print" style={{ display: 'flex', gap: '6px' }}>
                        <input
                          type="number"
                          step="0.1"
                          placeholder="Value"
                          style={{ width: '90px', margin: 0 }}
                          onChange={(e) =>
                            setResultInputs({ ...resultInputs, [b.bookingId]: e.target.value })
                          }
                        />
                        <button onClick={() => handleSaveResult(b.bookingId)}>Save</button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}