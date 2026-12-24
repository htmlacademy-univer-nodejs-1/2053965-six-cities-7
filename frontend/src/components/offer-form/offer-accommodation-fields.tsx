import Select from 'react-select';

import { TYPES } from '../../const';
import type { NewOffer } from '../../types/types';
import { capitalize } from '../../utils';
import { FormFieldName } from './form-field-name';

const ACCOMMODATION_LIMITS = {
  price: { min: 100, max: 100000 },
  bedrooms: { min: 1, max: 8 },
  maxAdults: { min: 1, max: 10 },
} as const;
const INTEGER_STEP = 1;

type OfferAccommodationFieldsProps = Pick<NewOffer, 'type' | 'price' | 'bedrooms' | 'maxAdults'>;

const OfferAccommodationFields = ({ type, price, bedrooms, maxAdults }: OfferAccommodationFieldsProps): JSX.Element => (
  <fieldset className="type-fieldset">
    <div className="form__input-wrapper">
      <label htmlFor="type" className="type-fieldset__label">
        Type
      </label>
      <Select
        className="type-fieldset__select"
        classNamePrefix="react-select"
        name={FormFieldName.Type}
        id="type"
        defaultValue={{ value: type, label: capitalize(type) }}
        options={TYPES.map((typeItem) => ({
          value: typeItem,
          label: capitalize(typeItem),
        }))}
      />
    </div>
    <div className="form__input-wrapper">
      <label htmlFor="price" className="type-fieldset__label">
        Price
      </label>
      <input
        className="form__input type-fieldset__number-input"
        type="number"
        placeholder="100"
        name={FormFieldName.Price}
        id="price"
        required
        min={ACCOMMODATION_LIMITS.price.min}
        max={ACCOMMODATION_LIMITS.price.max}
        defaultValue={price}
      />
    </div>
    <div className="form__input-wrapper">
      <label htmlFor="bedrooms" className="type-fieldset__label">
        Bedrooms
      </label>
      <input
        className="form__input type-fieldset__number-input"
        type="number"
        placeholder="1"
        name={FormFieldName.Bedrooms}
        id="bedrooms"
        required
        step={INTEGER_STEP}
        min={ACCOMMODATION_LIMITS.bedrooms.min}
        max={ACCOMMODATION_LIMITS.bedrooms.max}
        defaultValue={bedrooms}
      />
    </div>
    <div className="form__input-wrapper">
      <label htmlFor="maxAdults" className="type-fieldset__label">
        Max adults
      </label>
      <input
        className="form__input type-fieldset__number-input"
        type="number"
        placeholder="1"
        name={FormFieldName.MaxAdults}
        id="maxAdults"
        required
        step={INTEGER_STEP}
        min={ACCOMMODATION_LIMITS.maxAdults.min}
        max={ACCOMMODATION_LIMITS.maxAdults.max}
        defaultValue={maxAdults}
      />
    </div>
  </fieldset>
);

export default OfferAccommodationFields;
