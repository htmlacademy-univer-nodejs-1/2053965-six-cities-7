import { GOODS } from '../../const';
import { FormFieldName } from './form-field-name';

type OfferAmenityFieldsProps = {
  chosenGoods: string[];
  hasError: boolean;
  onChange: () => void;
};

const OfferAmenityFields = ({ chosenGoods, hasError, onChange }: OfferAmenityFieldsProps): JSX.Element => (
  <fieldset className="goods-list" onChange={onChange}>
    <h2 className="goods-list__title">Goods</h2>
    {hasError && <p role="alert">Select at least one amenity.</p>}
    <ul className="goods-list__list">
      {GOODS.map((good) => (
        <li key={good} className="goods-list__item">
          <input
            type="checkbox"
            id={good}
            name={`${FormFieldName.GoodPrefix}${good}`}
            defaultChecked={chosenGoods.includes(good)}
          />
          <label className="goods-list__label" htmlFor={good}>
            {good}
          </label>
        </li>
      ))}
    </ul>
  </fieldset>
);

export default OfferAmenityFields;
