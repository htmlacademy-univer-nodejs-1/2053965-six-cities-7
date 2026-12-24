import { FormEvent, useCallback, useState } from 'react';
import Select from 'react-select';

import { City, NewOffer, Offer } from '../../types/types';

import LocationPicker from '../location-picker/location-picker';
import { CITIES, CityLocation, GOODS, TYPES } from '../../const';
import { capitalize } from '../../utils';

const OFFER_FORM_LIMITS = {
  titleLength: { min: 10, max: 100 },
  descriptionLength: { min: 20, max: 1024 },
  price: { min: 100, max: 100000 },
  bedrooms: { min: 1, max: 8 },
  maxAdults: { min: 1, max: 10 },
} as const;
const PHOTO_COUNT = 6;
const MIN_AMENITY_COUNT = 1;
const INTEGER_STEP = 1;

enum FormFieldName {
  Title = 'title',
  Description = 'description',
  CityName = 'cityName',
  PreviewImage = 'previewImage',
  Photo = 'photo',
  IsPremium = 'isPremium',
  Type = 'type',
  Bedrooms = 'bedrooms',
  MaxAdults = 'maxAdults',
  Price = 'price',
  GoodPrefix = 'good-',
}

const getGoods = (
  entries: IterableIterator<[string, FormDataEntryValue]>
): string[] => {
  const chosenGoods: string[] = [];
  for (const entry of entries) {
    if (entry[0].startsWith(FormFieldName.GoodPrefix)) {
      chosenGoods.push(entry[0].slice(FormFieldName.GoodPrefix.length));
    }
  }
  return chosenGoods;
};

const getCity = (cityName: FormDataEntryValue | null): City => {
  const name = String(cityName);
  if (cityName && CITIES.includes(name)) {
    return {
      name,
      location: CityLocation[name],
    };
  }

  return { name: CITIES[0], location: CityLocation[CITIES[0]] };
};

type OfferFormProps<T> = {
  offer: T;
  onSubmit: (offerData: T, photos: string[]) => void;
  isSubmitting?: boolean;
};

const OfferForm = <T extends Offer | NewOffer>({
  offer,
  onSubmit,
  isSubmitting = false,
}: OfferFormProps<T>): JSX.Element => {
  const {
    title,
    description,
    city,
    previewImage,
    isPremium,
    type,
    bedrooms,
    maxAdults,
    price,
    goods: chosenGoods,
    location,
  } = offer;
  const images = 'images' in offer ? offer.images : [];
  const [chosenLocation, setChosenLocation] = useState(location);
  const [chosenCity, setChosenCity] = useState(city);
  const [hasGoodsError, setHasGoodsError] = useState(false);

  const handleCityChange = (value: keyof typeof CityLocation) => {
    setChosenCity(getCity(value));
    setChosenLocation(CityLocation[value]);
  };

  const handleLocationChange = useCallback(
    ({ lat, lng }: { lat: number; lng: number }) => {
      setChosenLocation({ latitude: lat, longitude: lng });
    },
    []
  );

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const goods = getGoods(formData.entries());

    if (goods.length < MIN_AMENITY_COUNT) {
      setHasGoodsError(true);
      return;
    }

    const data = {
      ...offer,
      title: formData.get(FormFieldName.Title),
      description: formData.get(FormFieldName.Description),
      city: getCity(formData.get(FormFieldName.CityName)),
      previewImage: formData.get(FormFieldName.PreviewImage),
      isPremium: Boolean(formData.get(FormFieldName.IsPremium)),
      type: formData.get(FormFieldName.Type),
      bedrooms: Number(formData.get(FormFieldName.Bedrooms)),
      maxAdults: Number(formData.get(FormFieldName.MaxAdults)),
      price: Number(formData.get(FormFieldName.Price)),
      goods,
      location: chosenLocation,
    };

    const photos = formData.getAll(FormFieldName.Photo).map((photo) => String(photo).trim());
    onSubmit(data, photos);
  };

  return (
    <form
      className="form offer-form"
      action="#"
      method="post"
      onSubmit={handleFormSubmit}
    >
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
            minLength={OFFER_FORM_LIMITS.titleLength.min}
            maxLength={OFFER_FORM_LIMITS.titleLength.max}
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
          minLength={OFFER_FORM_LIMITS.descriptionLength.min}
          maxLength={OFFER_FORM_LIMITS.descriptionLength.max}
          defaultValue={description}
        />
      </div>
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
            min={OFFER_FORM_LIMITS.price.min}
            max={OFFER_FORM_LIMITS.price.max}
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
            min={OFFER_FORM_LIMITS.bedrooms.min}
            max={OFFER_FORM_LIMITS.bedrooms.max}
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
            min={OFFER_FORM_LIMITS.maxAdults.min}
            max={OFFER_FORM_LIMITS.maxAdults.max}
            defaultValue={maxAdults}
          />
        </div>
      </fieldset>
      <fieldset className="goods-list" onChange={() => setHasGoodsError(false)}>
        <h2 className="goods-list__title">Goods</h2>
        {hasGoodsError && <p role="alert">Select at least one amenity.</p>}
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
              handleCityChange(evt.value);
            }
          }}
        />
      </div>
      <LocationPicker
        city={chosenCity}
        onChange={handleLocationChange}
        location={chosenLocation}
      />
      <button className="form__submit button" type="submit" disabled={isSubmitting}>
        Save
      </button>
    </form>
  );
};

export default OfferForm;
