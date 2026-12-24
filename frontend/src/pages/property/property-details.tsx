import Bookmark from '../../components/bookmark/bookmark';
import type { Offer } from '../../types/types';
import { capitalize, getStarsWidth, pluralize } from '../../utils';
import PropertyOwnerActions from './property-owner-actions';

type PropertyDetailsProps = {
  offer: Offer;
  isAuthor: boolean;
};

const PropertyDetails = ({ offer, isAuthor }: PropertyDetailsProps): JSX.Element => {
  const { id, isPremium, title, rating, type, bedrooms, maxAdults, price, goods, host, description, city } = offer;

  return (
    <>
      {isPremium && (
        <div className="property__mark">
          <span>Premium</span>
        </div>
      )}
      <div className="property__name-wrapper">
        <h1 className="property__name">{title}</h1>
        <Bookmark offer={{ ...offer, city: city.name }} place="property" />
      </div>
      {isAuthor && <PropertyOwnerActions offerId={id} />}
      <div className="property__rating rating">
        <div className="property__stars rating__stars">
          <span style={{ width: getStarsWidth(rating) }} />
          <span className="visually-hidden">Rating</span>
        </div>
        <span className="property__rating-value rating__value">
          {rating}
        </span>
      </div>
      <ul className="property__features">
        <li className="property__feature property__feature--entire">
          {capitalize(type)}
        </li>
        <li className="property__feature property__feature--bedrooms">
          {bedrooms} {pluralize('Bedroom', bedrooms)}
        </li>
        <li className="property__feature property__feature--adults">
          Max {maxAdults} {pluralize('adult', maxAdults)}
        </li>
      </ul>
      <div className="property__price">
        <b className="property__price-value">€{price}</b>
        <span className="property__price-text">&nbsp;night</span>
      </div>
      <div className="property__inside">
        <h2 className="property__inside-title">What`&apos;s inside</h2>
        {goods.length > 0 && (
          <ul className="property__inside-list">
            {goods.map((good) => (
              <li key={good} className="property__inside-item">
                {good}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="property__host">
        <h2 className="property__host-title">Meet the host</h2>
        <div className="property__host-user user">
          <div
            className={`property__avatar-wrapper${
              host.isPro ? ' property__avatar-wrapper--pro' : ''
            } user__avatar-wrapper`}
          >
            <img
              className="property__avatar user__avatar"
              src={host.avatarUrl}
              width={74}
              height={74}
              alt={host.name}
            />
          </div>
          <span className="property__user-name">{host.name}</span>
          {host.isPro && (
            <span className="property__user-status">Pro</span>
          )}
        </div>
        <div className="property__description">
          <p className="property__text">{description}</p>
        </div>
      </div>
    </>
  );
};

export default PropertyDetails;
