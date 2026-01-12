import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { collection, addDoc, onSnapshot } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "./firebase";

function App() {
  const [image, setImage] = useState(null);
  const [location, setLocation] = useState(null);
  const [reports, setReports] = useState([]);

  // Get live reports
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "reports"), (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, []);

  // Get user location
  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(pos => {
      setLocation({
        lat: pos.coords.latitude,
        lng: pos.coords.longitude
      });
    });
  };

  // Submit report
  const submitReport = async () => {
    if (!image || !location) return alert("Missing data");

    const imgRef = ref(storage, `reports/${Date.now()}.jpg`);
    await uploadBytes(imgRef, image);
    const imageURL = await getDownloadURL(imgRef);

    await addDoc(collection(db, "reports"), {
      imageURL,
      location,
      severity: "High",
      issue: "Pothole",
      timestamp: new Date()
    });

    alert("Report Submitted!");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>🛣️ Snap & Fix – Civic Issue Reporter</h2>

      <input type="file" onChange={(e) => setImage(e.target.files[0])} />
      <br /><br />
      <button onClick={getLocation}>📍 Capture Location</button>
      <button onClick={submitReport}>🚀 Submit</button>

      <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: "400px", marginTop: 20 }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {reports.map(rep => (
          <Marker key={rep.id} position={[rep.location.lat, rep.location.lng]}>
            <Popup>
              <b>{rep.issue}</b><br />
              Severity: {rep.severity}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default App;
