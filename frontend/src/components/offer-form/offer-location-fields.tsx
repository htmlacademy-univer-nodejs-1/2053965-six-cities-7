import Select from 'react-select';

import { CITIES } from '../../const';
import type { City, CityName, Location } from '../../types/types';
import LocationPicker from '../location-picker/location-picker';
import { FormFieldName } from './form-field-name';

type OfferLocationFieldsProps = {
  city: City;
  location: Location;
  onCityChange: (city: CityName) => void;
  onLocationChange: (coordinates: { lat: number; lng: number }) => void;
};

const OfferLocationFields = ({ city, location, onCityChange, onLocationChange }: OfferLocationFieldsProps): JSX.Element => (
  <>
    <div className="form__input-wrapper location-picker">
      <label htmlFor="cityName" className="location-picker__label">
        Location
      </label>
      <Select
        className="location-picker__select"
        classNamePrefix="react-select"
        name={FormFieldName.CityName}
        id="cityName"
        defaultValue={{ value: city.name, label: city.name }}
        options={CITIES.map((cityItem) => ({
          value: cityItem,
          label: cityItem,
        }))}
        onChange={(evt) => {
          if (evt) {
            onCityChange(evt.value);
          }
        }}
      />
    </div>
    <LocationPicker
      city={city}
      onChange={onLocationChange}
      location={location}
    />
  </>
);

export default OfferLocationFields;
