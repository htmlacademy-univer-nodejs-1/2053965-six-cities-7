import { FormFieldName } from './form-field-name';

const PHOTO_COUNT = 6;

type OfferPhotoFieldsProps = {
  previewImage: string;
  images: string[];
};

const OfferPhotoFields = ({ previewImage, images }: OfferPhotoFieldsProps): JSX.Element => (
  <>
    <div className="form__input-wrapper">
      <label htmlFor="previewImage" className="offer-form__label">
        Preview Image
      </label>
      <input
        className="form__input offer-form__text-input"
        type="text"
        placeholder="Preview image"
        name={FormFieldName.PreviewImage}
        id="previewImage"
        required
        defaultValue={previewImage}
      />
    </div>
    <fieldset>
      <legend>Gallery photo links</legend>
      {Array.from({ length: PHOTO_COUNT }, (_, index) => (
        <div className="form__input-wrapper" key={index}>
          <label htmlFor={`photo-${index}`}>Photo {index + 1}</label>
          <input
            className="form__input offer-form__text-input"
            type="text"
            id={`photo-${index}`}
            name={FormFieldName.Photo}
            defaultValue={images[index]}
            required
          />
        </div>
      ))}
    </fieldset>
  </>
);

export default OfferPhotoFields;
