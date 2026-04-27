import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to handle map clicks for selecting location
const LocationMarker = ({ position, setPosition, isEditing }) => {
    const map = useMap();

    useMapEvents({
        click(e) {
            if (isEditing) {
                setPosition([e.latlng.lat, e.latlng.lng]);
            }
        },
    });

    useEffect(() => {
        if (position) {
            map.flyTo(position, map.getZoom());
        }
    }, [position, map]);

    return position ? (
        <Marker position={position} />
    ) : null;
};

const ClinicMap = ({ lat, lng, onLocationChange, isEditing }) => {
    const [position, setPosition] = useState(lat && lng ? [lat, lng] : [32.2227, 35.2621]); // Default to Nablus

    useEffect(() => {
        if (lat && lng) {
            setPosition([lat, lng]);
        }
    }, [lat, lng]);

    const handlePositionChange = (newPos) => {
        setPosition(newPos);
        if (onLocationChange) {
            onLocationChange(newPos[0], newPos[1]);
        }
    };

    return (
        <div className="w-full h-full min-h-[300px] rounded-xl overflow-hidden border border-gray-200 shadow-inner relative z-0">
            <MapContainer
                center={position}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker
                    position={position}
                    setPosition={handlePositionChange}
                    isEditing={isEditing}
                />
            </MapContainer>

            {isEditing && (
                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-md z-[400] text-xs font-bold text-blue-600 border border-blue-100">
                    📍 اضغط على الخريطة لتحديد موقع العيادة
                </div>
            )}
        </div>
    );
};

export default ClinicMap;
