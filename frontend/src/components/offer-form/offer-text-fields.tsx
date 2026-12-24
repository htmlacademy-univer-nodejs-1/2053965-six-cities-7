import type { NewOffer } from '../../types/types';
import { FormFieldName } from './form-field-name';

const TEXT_LIMITS = {
  titleLength: { min: 10, max: 100 },
  descriptionLength: { min: 20, max: 1024 },
} as const;

type OfferTextFieldsProps = Pick<NewOffer, 'title' | 'isPremium' | 'description'>;

const OfferTextFields = ({ title, isPremium, description }: OfferTextFieldsProps): JSX.Element => (
  <>
    <fieldset className="title-fieldset">
      <div className="form__input-wrapper">
        <label htmlFor="title" className="title-fieldset__label">
          Title
        </label>
        <input
          className="form__input title-fieldset__text-input"
          placeholder="Title"
          name={FormFieldName.Title}
          id="title"
          required
          minLength={TEXT_LIMITS.titleLength.min}
          maxLength={TEXT_LIMITS.titleLength.max}
          defaultValue={title}
        />
      </div>
      <div className="title-fieldset__checkbox-wrapper">
        <input
          className="form__input"
          type="checkbox"
          name={FormFieldName.IsPremium}
          id="isPremium"
          defaultChecked={isPremium}
        />
        <label htmlFor="isPremium" className="title-fieldset__checkbox-label">
          Premium
        </label>
      </div>
    </fieldset>
    <div className="form__input-wrapper">
      <label htmlFor="description" className="offer-form__label">
        Description
      </label>
      <textarea
        className="form__input offer-form__textarea"
        placeholder="Description"
        name={FormFieldName.Description}
        id="description"
        required
        minLength={TEXT_LIMITS.descriptionLength.min}
        maxLength={TEXT_LIMITS.descriptionLength.max}
        defaultValue={description}
      />
    </div>
  </>
);

export default OfferTextFields;
