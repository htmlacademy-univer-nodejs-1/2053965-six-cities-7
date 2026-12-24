import { FormEvent, useCallback, useState } from 'react';

import { CITIES, CityLocation } from '../../const';
import type { City, CityName, NewOffer, Offer } from '../../types/types';
import { FormFieldName } from './form-field-name';
import OfferAccommodationFields from './offer-accommodation-fields';
import OfferAmenityFields from './offer-amenity-fields';
import OfferLocationFields from './offer-location-fields';
import OfferPhotoFields from './offer-photo-fields';
import OfferTextFields from './offer-text-fields';

const MIN_AMENITY_COUNT = 1;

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

  const handleCityChange = (value: CityName) => {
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
      <OfferTextFields title={title} isPremium={isPremium} description={description} />
      <OfferPhotoFields previewImage={previewImage} images={images} />
      <OfferAccommodationFields type={type} price={price} bedrooms={bedrooms} maxAdults={maxAdults} />
      <OfferAmenityFields
        chosenGoods={chosenGoods}
        hasError={hasGoodsError}
        onChange={() => setHasGoodsError(false)}
      />
      <OfferLocationFields
        city={chosenCity}
        location={chosenLocation}
        onCityChange={handleCityChange}
        onLocationChange={handleLocationChange}
      />
      <button className="form__submit button" type="submit" disabled={isSubmitting}>
        Save
      </button>
    </form>
  );
};

export default OfferForm;
