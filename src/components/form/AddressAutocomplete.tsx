import React, { useEffect, useRef, useState } from 'react';
import { loadGoogleMapsScript } from '../../config/googleMaps';

interface Props {
  value: string;
  onChange: (val: string) => void;
  placeholdertext: string;
  onSelectAddress: (components: {
    address: string;
    city: string;
    state: string;
    country: string;
    zip: string;
    street: string;
    lat: string;
    lng: string;
  }) => void;
  error?: string;
}

export const AddressAutocomplete: React.FC<Props> = ({
  value,
  onChange,
  onSelectAddress,
  error,
  placeholdertext,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    loadGoogleMapsScript()
      .then(() => setScriptLoaded(true))
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!scriptLoaded || !window.google || !inputRef.current) return;

    const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
      types: ['geocode'],
      componentRestrictions: { country: 'ma' },
    });

    const handlePlaceSelect = () => {
      const place = autocomplete.getPlace();
      if (!place.address_components) return;

      const getComponent = (type: string) =>
        place.address_components?.find((comp) => comp.types.includes(type))?.long_name || '';

      const address = place.formatted_address || value;
      const city = getComponent('locality') || getComponent('sublocality') || '';
      const state = getComponent('administrative_area_level_1');
      const country = getComponent('country');
      const zip = getComponent('postal_code');
      const street = getComponent('route') || '';
      const lat = place.geometry?.location?.lat()?.toString() || '';
      const lng = place.geometry?.location?.lng()?.toString() || '';

      onSelectAddress({
        address,
        city,
        state,
        country,
        zip,
        street,
        lat,
        lng,
      });
    };

    autocomplete.addListener('place_changed', handlePlaceSelect);

    const input = inputRef.current;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const pacItem = document.querySelector('.pac-item');
        if (pacItem) {
          (pacItem as HTMLElement).click();
        }
      }
    };

    input.addEventListener('keydown', handleKeyDown);
    return () => {
      input.removeEventListener('keydown', handleKeyDown);
    };
  }, [scriptLoaded]);

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholdertext}
        className={`w-full px-3 py-2 text-sm rounded-lg outline-none bg-white transition-all
          border focus:ring-2
          ${error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-gray-300 focus:ring-blue-500'
          }
        `}
      />
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  );
};