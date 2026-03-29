import { useMemo } from 'react';
import { Marker, Popup } from 'react-leaflet';
import { createScaledMarker } from '../../utils/markerUtils';
import CheckinPopupWithPhotos from './CheckinPopupWithPhotos';

const CustomMarker = ({ venue }) => {
  const icon = useMemo(() => createScaledMarker(venue), [venue]);

  // For venue frequency map, we'll show photos from the most recent check-in if available
  // The CheckinPopupWithPhotos component will handle this by checking if checkinId exists
  return (
    <Marker
      position={[parseFloat(venue.latitude), parseFloat(venue.longitude)]}
      icon={icon}
    >
      <Popup maxWidth={400} minWidth={300}>
        <CheckinPopupWithPhotos venue={venue} checkinId={venue.most_recent_checkin_id} />
      </Popup>
    </Marker>
  );
};

export default CustomMarker;
