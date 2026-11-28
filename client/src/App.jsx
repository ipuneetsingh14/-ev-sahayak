
import { useEffect, useState } from "react";

function App() {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStation, setSelectedStation] = useState(null);

  const [bookingStation, setBookingStation] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [showBookings, setShowBookings] = useState(false);

  const [bookings, setBookings] = useState([]);
const [bookingsLoading, setBookingsLoading] = useState(false);
const [showBookings, setShowBookings] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("evUser")) || null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    localStorage.getItem("evToken") || ""
  );

  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [bookingForm, setBookingForm] = useState({
    name: "",
    vehicleNumber: "",
    date: "",
    time: "",
  });

  const handleAuthChange = (event) => {
    const { name, value } = event.target;

    setAuthForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();

    try {
      const endpoint =
        authMode === "login"
          ? "http://localhost:5000/api/auth/login"
          : "http://localhost:5000/api/auth/register";

      const body =
        authMode === "login"
          ? {
              email: authForm.email,
              password: authForm.password,
            }
          : {
              name: authForm.name,
              email: authForm.email,
              password: authForm.password,
            };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Authentication failed");
      }

      if (authMode === "register") {
        alert("Registration successful. Please log in.");

        setAuthMode("login");
        setAuthForm({
          name: "",
          email: authForm.email,
          password: "",
        });

        return;
      }

      localStorage.setItem("evToken", data.token);
      localStorage.setItem("evUser", JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);
      setShowAuth(false);

      setAuthForm({
        name: "",
        email: "",
        password: "",
      });

      alert("Login successful!");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("evToken");
    localStorage.removeItem("evUser");

    setToken("");
    setUser(null);
    setShowBookings(false);

    alert("Logged out successfully.");
  };

  const fetchStations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "http://localhost:5000/api/stations"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch charging stations");
      }

      const data = await response.json();
      setStations(data.stations || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      setBookingsLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/bookings",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch bookings");
      }

      setBookings(Array.isArray(data) ? data : []);
    } catch (error) {
      alert(error.message);
    } finally {
      setBookingsLoading(false);
    }
  };
  const handleCancelBooking = async (bookingId) => {
  if (!token) {
    alert("Please login to cancel a booking.");
    return;
  }

  const confirmCancel = window.confirm(
    "Are you sure you want to cancel this booking?"
  );

  if (!confirmCancel) {
    return;
  }

  try {
    const response = await fetch(
      `http://localhost:5000/api/bookings/${bookingId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to cancel booking");
    }

    alert("Booking cancelled successfully.");

    // Refresh the bookings list
    await fetchBookings();
  } catch (error) {
    alert(error.message);
  }
};

  useEffect(() => {
    fetchStations();
  }, []);

  const handleViewStation = (station) => {
    setSelectedStation(station);
  };

  const handleGetDirections = (station) => {
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${station.latitude},${station.longitude}`;

    window.open(mapsUrl, "_blank");
  };

  const handleBookSlot = (station) => {
    if (!token) {
      alert("Please login or create an account before booking a charging slot.");

      setAuthMode("login");
      setShowAuth(true);
      return;
    }

    setBookingStation(station);
    setSelectedStation(null);

    setBookingForm({
      name: "",
      vehicleNumber: "",
      date: "",
      time: "",
    });
  };

  const handleBookingChange = (event) => {
    const { name, value } = event.target;

    setBookingForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  const handleBookingSubmit = async (event) => {
    event.preventDefault();

    try {
      setBookingLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/bookings",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: bookingForm.name,
            vehicleNumber: bookingForm.vehicleNumber,
            date: bookingForm.date,
            time: bookingForm.time,
            stationId: bookingStation._id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed");
      }

      alert(
        `Booking request submitted successfully!\n\n` +
          `Station: ${data.booking.stationName}\n` +
          `Name: ${data.booking.name}\n` +
          `Vehicle Number: ${data.booking.vehicleNumber}\n` +
          `Date: ${data.booking.date}\n` +
          `Time: ${data.booking.time}\n` +
          `Status: ${data.booking.status}`
      );

      setBookingStation(null);

      await fetchBookings();
      setShowBookings(true);

      setBookingForm({
        name: "",
        vehicleNumber: "",
        date: "",
        time: "",
      });
    } catch (error) {
      alert(error.message);
    } finally {
      setBookingLoading(false);
    }
  };

  const handleShowBookings = async () => {
    if (!token) {
      alert("Please login to view your bookings.");

      setAuthMode("login");
      setShowAuth(true);
      return;
    }

    setShowBookings(true);
    await fetchBookings();
  };

  const filteredStations = stations.filter((station) => {
    const search = searchTerm.toLowerCase();

    return (
      station.name?.toLowerCase().includes(search) ||
      station.city?.toLowerCase().includes(search) ||
      station.address?.toLowerCase().includes(search)
    );
  });

  return (
    <div style={styles.page}>
      <nav style={styles.navbar}>
        <h1 style={styles.logo}>⚡ EV Sahayak</h1>

        <div style={styles.navActions}>
          <span style={styles.navText}>
            {user ? `Welcome, ${user.name}` : "Smart EV Charging"}
          </span>

          {user ? (
            <>
              <button
                style={styles.bookingsNavButton}
                onClick={handleShowBookings}
              >
                📋 My Bookings
              </button>

              <button
                style={styles.logoutButton}
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <button
              style={styles.bookingsNavButton}
              onClick={() => {
                setAuthMode("login");
                setShowAuth(true);
              }}
            >
              🔐 Login / Signup
            </button>
          )}
        </div>
      </nav>

      <main style={styles.container}>
        {showAuth && (
          <section style={styles.authPanel}>
            <div style={styles.detailsPanelHeader}>
              <h2 style={styles.detailsHeading}>
                {authMode === "login" ? "Login" : "Create Account"}
              </h2>

              <button
                style={styles.closeButton}
                onClick={() => setShowAuth(false)}
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} style={styles.bookingForm}>
              {authMode === "register" && (
                <>
                  <label style={styles.formLabel}>Name</label>

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={authForm.name}
                    onChange={handleAuthChange}
                    style={styles.formInput}
                    required
                  />
                </>
              )}

              <label style={styles.formLabel}>Email</label>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={authForm.email}
                onChange={handleAuthChange}
                style={styles.formInput}
                required
              />

              <label style={styles.formLabel}>Password</label>

              <input
                type="password"
                name="password"
                placeholder="Minimum 6 characters"
                value={authForm.password}
                onChange={handleAuthChange}
                style={styles.formInput}
                minLength="6"
                required
              />

              <button
                type="submit"
                style={styles.submitButton}
              >
                {authMode === "login" ? "Login" : "Create Account"}
              </button>
            </form>

            <p style={styles.authSwitchText}>
              {authMode === "login"
                ? "Don't have an account?"
                : "Already have an account?"}
            </p>

            <button
              style={styles.authSwitchButton}
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthForm({
                  name: "",
                  email: "",
                  password: "",
                });
              }}
            >
              {authMode === "login"
                ? "Create a new account"
                : "Login instead"}
            </button>
          </section>
        )}

        <section style={styles.hero}>
          <h2 style={styles.heading}>Find EV Charging Stations</h2>

          <p style={styles.subtitle}>
            Discover charging stations and check port availability near you.
          </p>

          <input
            type="text"
            placeholder="Search by station name, city or address..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            style={styles.searchInput}
          />

          <div style={styles.actionButtons}>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                style={styles.clearButton}
              >
                Clear Search
              </button>
            )}

            <button
              onClick={fetchStations}
              style={styles.refreshButton}
              disabled={loading}
            >
              {loading ? "Refreshing..." : "🔄 Refresh Stations"}
            </button>
          </div>
        </section>

        {showBookings && (
          <section style={styles.bookingsPanel}>
            <div style={styles.detailsPanelHeader}>
              <h2 style={styles.detailsHeading}>My Bookings</h2>

              <button
                style={styles.closeButton}
                onClick={() => setShowBookings(false)}
              >
                ✕ Close
              </button>
            </div>

            {bookingsLoading && (
              <p style={styles.message}>Loading bookings...</p>
            )}

            {!bookingsLoading && bookings.length === 0 && (
              <p style={styles.message}>No bookings found.</p>
            )}

            {!bookingsLoading &&
              bookings.map((booking) => (
                <article key={booking._id} style={styles.bookingCard}>
                  <div style={styles.bookingCardHeader}>
                    <h3 style={styles.bookingStationName}>
                      {booking.stationName}
                    </h3>

                    <span
                      style={{
                        ...styles.bookingStatus,
                        backgroundColor:
                          booking.status === "Confirmed"
                            ? "#dcfce7"
                            : booking.status === "Cancelled"
                            ? "#fee2e2"
                            : "#fef3c7",
                        color:
                          booking.status === "Confirmed"
                            ? "#166534"
                            : booking.status === "Cancelled"
                            ? "#991b1b"
                            : "#92400e",
                      }}
                    >
                      {booking.status === "Pending"
  ? "Booking Pending"
  : booking.status}
                    </span>
                  </div>
                  {booking.status !== "Cancelled" && (
  <button
    type="button"
    onClick={() => handleCancelBooking(booking._id)}
    style={{
      marginTop: "10px",
      marginBottom: "12px",
      padding: "10px 16px",
      backgroundColor: "#dc2626",
      color: "#ffffff",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "600",
    }}
  >
    Cancel Booking
  </button>
)}

                  <p>
                    <strong>Name:</strong> {booking.name}
                  </p>
                  <p>
  <strong>Booking ID:</strong> {booking._id.slice(-8).toUpperCase()}
</p>
                  <p>
  <strong>Charging Port:</strong> Port {booking.portNumber}
</p>

                  <p>
                    <strong>Vehicle Number:</strong>{" "}
                    {booking.vehicleNumber}
                  </p>

                  <p>
                    <strong>Date:</strong> {booking.date}
                  </p>

                  <p>
                    <strong>Time:</strong> {booking.time}
                  </p>
                </article>
              ))}
          </section>
        )}

        {loading && <p style={styles.message}>Loading stations...</p>}

        {error && <p style={styles.error}>{error}</p>}

        {!loading && !error && filteredStations.length === 0 && (
          <p style={styles.message}>No charging stations found.</p>
        )}

        {!loading && !error && (
          <p style={styles.stationCount}>
            Showing {filteredStations.length} charging station(s)
          </p>
        )}

        <section style={styles.grid}>
          {filteredStations.map((station) => (
            <article key={station._id} style={styles.card}>
              <div style={styles.cardHeader}>
                <h3 style={styles.stationName}>{station.name}</h3>

                <span
                  style={{
                    ...styles.badge,
                    backgroundColor: station.isAvailable
                      ? "#dcfce7"
                      : "#fee2e2",
                    color: station.isAvailable
                      ? "#166534"
                      : "#991b1b",
                  }}
                >
                  {station.isAvailable ? "Available" : "Unavailable"}
                </span>
              </div>

              <p style={styles.address}>📍 {station.address}</p>
              <p style={styles.city}>{station.city}</p>

              <div style={styles.details}>
                <div>
                  <span style={styles.label}>Charging ports</span>

                  <strong style={styles.value}>
                    {station.availablePorts}/{station.totalPorts}
                  </strong>
                </div>

                <div>
                  <span style={styles.label}>Price per unit</span>

                  <strong style={styles.value}>
                    ₹{station.pricePerUnit}
                  </strong>
                </div>
              </div>

              <div style={styles.cardButtons}>
                <button
                  style={styles.button}
                  onClick={() => handleViewStation(station)}
                >
                  View Station
                </button>

                <button
                  style={styles.bookButton}
                  onClick={() => handleBookSlot(station)}
                  disabled={!station.isAvailable}
                >
                  🔌 Book Charging Slot
                </button>

                <button
                  style={styles.directionsButton}
                  onClick={() => handleGetDirections(station)}
                >
                  📍 Get Directions
                </button>
              </div>
            </article>
          ))}
        </section>

        {selectedStation && (
          <section style={styles.detailsPanel}>
            <div style={styles.detailsPanelHeader}>
              <h2 style={styles.detailsHeading}>Station Details</h2>

              <button
                style={styles.closeButton}
                onClick={() => setSelectedStation(null)}
              >
                ✕ Close
              </button>
            </div>

            <h3 style={styles.selectedStationName}>
              {selectedStation.name}
            </h3>

            <p style={styles.selectedInfo}>
              📍 {selectedStation.address}, {selectedStation.city}
            </p>

            <div style={styles.selectedDetailsGrid}>
              <div style={styles.infoBox}>
                <span style={styles.label}>Total Ports</span>
                <strong style={styles.value}>
                  {selectedStation.totalPorts}
                </strong>
              </div>

              <div style={styles.infoBox}>
                <span style={styles.label}>Available Ports</span>
                <strong style={styles.value}>
                  {selectedStation.availablePorts}
                </strong>
              </div>

              <div style={styles.infoBox}>
                <span style={styles.label}>Price per Unit</span>
                <strong style={styles.value}>
                  ₹{selectedStation.pricePerUnit}
                </strong>
              </div>

              <div style={styles.infoBox}>
                <span style={styles.label}>Status</span>
                <strong
                  style={{
                    ...styles.value,
                    color: selectedStation.isAvailable
                      ? "#16a34a"
                      : "#dc2626",
                  }}
                >
                  {selectedStation.isAvailable
                    ? "Available"
                    : "Unavailable"}
                </strong>
              </div>
            </div>

            <div style={styles.detailsPanelButtons}>
              <button
                style={styles.bookButton}
                onClick={() => handleBookSlot(selectedStation)}
                disabled={!selectedStation.isAvailable}
              >
                🔌 Book Charging Slot
              </button>

              <button
                style={styles.directionsButton}
                onClick={() => handleGetDirections(selectedStation)}
              >
                📍 Get Directions
              </button>
            </div>
          </section>
        )}

        {bookingStation && (
          <section style={styles.bookingPanel}>
            <div style={styles.detailsPanelHeader}>
              <h2 style={styles.detailsHeading}>Book Charging Slot</h2>

              <button
                style={styles.closeButton}
                onClick={() => setBookingStation(null)}
                disabled={bookingLoading}
              >
                ✕ Close
              </button>
            </div>

            <p style={styles.selectedInfo}>
              Booking at: <strong>{bookingStation.name}</strong>
            </p>

            <form
              onSubmit={handleBookingSubmit}
              style={styles.bookingForm}
            >
              <label style={styles.formLabel}>Your Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={bookingForm.name}
                onChange={handleBookingChange}
                style={styles.formInput}
                required
              />

              <label style={styles.formLabel}>Vehicle Number</label>

              <input
                type="text"
                name="vehicleNumber"
                placeholder="e.g. UP14AB1234"
                value={bookingForm.vehicleNumber}
                onChange={handleBookingChange}
                style={styles.formInput}
                required
              />

              <label style={styles.formLabel}>Charging Date</label>

              <input
                type="date"
                name="date"
                value={bookingForm.date}
                onChange={handleBookingChange}
                style={styles.formInput}
                required
              />

              <label style={styles.formLabel}>Charging Time</label>

              <input
                type="time"
                name="time"
                value={bookingForm.time}
                onChange={handleBookingChange}
                style={styles.formInput}
                required
              />

              <button
                type="submit"
                style={styles.submitButton}
                disabled={bookingLoading}
              >
                {bookingLoading
                  ? "Submitting Booking..."
                  : "Submit Booking Request"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f4f7f6",
    color: "#17221d",
    fontFamily: "Arial, sans-serif",
  },

  navbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    padding: "20px 8%",
    backgroundColor: "#123c2a",
    color: "white",
    flexWrap: "wrap",
  },

  logo: {
    margin: 0,
    fontSize: "24px",
  },

  navActions: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
  },

  navText: {
    fontSize: "14px",
  },

  bookingsNavButton: {
    border: "none",
    borderRadius: "8px",
    padding: "10px 14px",
    backgroundColor: "#facc15",
    color: "#17221d",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  logoutButton: {
    border: "none",
    borderRadius: "8px",
    padding: "10px 14px",
    backgroundColor: "#ef4444",
    color: "white",
    fontSize: "14px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  authPanel: {
    marginBottom: "35px",
    backgroundColor: "white",
    borderRadius: "16px",
    padding: "30px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
    border: "2px solid #facc15",
  },

  authSwitchText: {
    textAlign: "center",
    color: "#64748b",
    marginTop: "20px",
    marginBottom: "8px",
  },

  authSwitchButton: {
    display: "block",
    margin: "0 auto",
    border: "none",
    backgroundColor: "transparent",
    color: "#2563eb",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: "14px",
  },

  container: {
    width: "84%",
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "45px 0",
  },

  hero: {
    textAlign: "center",
    marginBottom: "35px",
  },

  heading: {
    fontSize: "36px",
    marginBottom: "12px",
  },

  subtitle: {
    color: "#64748b",
    fontSize: "17px",
    marginBottom: "25px",
  },

  searchInput: {
    width: "100%",
    maxWidth: "600px",
    padding: "14px 18px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    fontSize: "16px",
    outline: "none",
    boxSizing: "border-box",
  },

  actionButtons: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginTop: "12px",
  },

  clearButton: {
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#64748b",
    color: "white",
    fontSize: "14px",
    cursor: "pointer",
  },

  refreshButton: {
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    backgroundColor: "#2563eb",
    color: "white",
    fontSize: "14px",
    cursor: "pointer",
  },

  stationCount: {
    marginBottom: "20px",
    color: "#475569",
    fontSize: "15px",
    fontWeight: "bold",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "24px",
  },

  card: {
    backgroundColor: "white",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
  },

  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "12px",
  },

  stationName: {
    margin: 0,
    fontSize: "21px",
  },

  badge: {
    borderRadius: "20px",
    padding: "6px 10px",
    fontSize: "12px",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  },

  address: {
    marginTop: "20px",
    marginBottom: "8px",
    color: "#334155",
  },

  city: {
    color: "#64748b",
  },

  details: {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    marginTop: "25px",
    marginBottom: "25px",
  },

  label: {
    display: "block",
    color: "#64748b",
    fontSize: "13px",
    marginBottom: "6px",
  },

  value: {
    fontSize: "20px",
  },

  cardButtons: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  button: {
    width: "100%",
    border: "none",
    borderRadius: "10px",
    padding: "12px",
    backgroundColor: "#16a34a",
    color: "white",
    fontSize: "15px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  bookButton: {
    width: "100%",
    border: "none",
    borderRadius: "10px",
    padding: "12px",
    backgroundColor: "#9333ea",
    color: "white",
    fontSize: "15px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  directionsButton: {
    width: "100%",
    border: "none",
    borderRadius: "10px",
    padding: "12px",
    backgroundColor: "#0f766e",
    color: "white",
    fontSize: "15px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  detailsPanel: {
    marginTop: "40px",
    backgroundColor: "white",
    borderRadius: "16px",
    padding: "30px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
    border: "2px solid #16a34a",
  },

  bookingPanel: {
    marginTop: "40px",
    backgroundColor: "white",
    borderRadius: "16px",
    padding: "30px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
    border: "2px solid #9333ea",
  },

  bookingsPanel: {
    marginBottom: "35px",
    backgroundColor: "white",
    borderRadius: "16px",
    padding: "30px",
    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.1)",
    border: "2px solid #2563eb",
  },

  bookingCard: {
    border: "1px solid #cbd5e1",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "15px",
    backgroundColor: "#f8fafc",
  },

  bookingCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "15px",
    flexWrap: "wrap",
  },

  bookingStationName: {
    margin: 0,
    fontSize: "20px",
    color: "#123c2a",
  },

  bookingStatus: {
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "bold",
  },

  detailsPanelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    marginBottom: "20px",
  },

  detailsHeading: {
    margin: 0,
    fontSize: "26px",
    color: "#123c2a",
  },

  closeButton: {
    border: "none",
    borderRadius: "8px",
    padding: "9px 14px",
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    cursor: "pointer",
    fontWeight: "bold",
  },

  selectedStationName: {
    fontSize: "24px",
    marginBottom: "10px",
  },

  selectedInfo: {
    color: "#475569",
    marginBottom: "25px",
  },

  selectedDetailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "16px",
    marginBottom: "25px",
  },

  infoBox: {
    backgroundColor: "#f1f5f9",
    borderRadius: "10px",
    padding: "18px",
  },

  detailsPanelButtons: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  bookingForm: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  formLabel: {
    fontWeight: "bold",
    color: "#334155",
    marginTop: "8px",
  },

  formInput: {
    width: "100%",
    padding: "13px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "16px",
    boxSizing: "border-box",
  },

  submitButton: {
    marginTop: "15px",
    border: "none",
    borderRadius: "10px",
    padding: "14px",
    backgroundColor: "#9333ea",
    color: "white",
    fontSize: "16px",
    fontWeight: "bold",
    cursor: "pointer",
  },

  message: {
    textAlign: "center",
    color: "#64748b",
  },

  error: {
    textAlign: "center",
    color: "#dc2626",
  },
};

export default App;