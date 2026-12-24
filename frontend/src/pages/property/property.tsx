import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';

import ReviewList from '../../components/review-list/review-list';
import Map from '../../components/map/map';
import Card from '../../components/card/card';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  fetchOffer,
  fetchPremiumOffers,
  fetchComments,
  postComment,
  deleteOffer,
} from '../../store/action';
import Spinner from '../../components/spinner/spinner';
import { capitalize, getStarsWidth, pluralize } from '../../utils';
import { CommentAuth } from '../../types/types';
import { getIsAuthorized } from '../../store/user-process/selectors';
import {
  getIsOfferLoading,
  getOfferLoadId,
  getPremiumOffers,
  getOffer,
  selectComments,
  getCommentsLoadStatus,
  getCommentStatus,
} from '../../store/site-data/selectors';
import { getUser } from '../../store/user-process/selectors';
import Bookmark from '../../components/bookmark/bookmark';
import { AppRoute, SubmitStatus } from '../../const';
import { getOfferImageSource } from '../../offer-images';

const Property = (): JSX.Element => {
  const { id: routeId } = useParams();
  const dispatch = useAppDispatch();
  const isAuthorized = useAppSelector(getIsAuthorized);
  const isOfferLoading = useAppSelector(getIsOfferLoading);
  const offerLoadId = useAppSelector(getOfferLoadId);
  const user = useAppSelector(getUser);
  const offer = useAppSelector(getOffer);
  const premiumOffers = useAppSelector(getPremiumOffers);
  const comments = useAppSelector(selectComments);
  const commentsLoadStatus = useAppSelector(getCommentsLoadStatus);
  const commentStatus = useAppSelector(getCommentStatus);
  const [isDeleting, setIsDeleting] = useState(false);
  const offerCity = offer?.id === routeId ? offer?.city.name : undefined;

  useEffect(() => {
    if (routeId) {
      const request = dispatch(fetchOffer(routeId));
      return () => request.abort();
    }
  }, [routeId, dispatch]);

  useEffect(() => {
    if (routeId && offerCity) {
      const commentsRequest = dispatch(fetchComments(routeId));
      const premiumRequest = dispatch(fetchPremiumOffers(offerCity));

      return () => {
        commentsRequest.abort();
        premiumRequest.abort();
      };
    }
  }, [dispatch, routeId, offerCity]);

  if (isOfferLoading || offerLoadId !== routeId) {
    return <Spinner />;
  }

  if (!offer) {
    return <p role="alert">Could not load this offer.</p>;
  }

  const {
    id,
    images,
    isPremium,
    title,
    rating,
    type,
    bedrooms,
    maxAdults,
    price,
    goods,
    host,
    description,
    city,
    location,
  } = offer;
  const isAuthor = isAuthorized && host.email === user.trim().toLowerCase();

  const handleDeleteClick = async () => {
    if (isDeleting) {
      return;
    }

    setIsDeleting(true);
    await dispatch(deleteOffer(id));
    setIsDeleting(false);
  };

  const handleFormSubmit = (formData: Omit<CommentAuth, 'id'>) => {
    dispatch(postComment({ id, ...formData }));
  };

  return (
    <div className="page">
      <main className="page__main page__main--property">
        <section className="property">
          <div className="property__gallery-container container">
            <div className="property__gallery">
              {images.map((image) => (
                <div key={image} className="property__image-wrapper">
                  <img className="property__image" src={getOfferImageSource(image)} alt="Studio" />
                </div>
              ))}
            </div>
          </div>
          <div className="property__container container">
            <div className="property__wrapper">
              {isPremium && (
                <div className="property__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="property__name-wrapper">
                <h1 className="property__name">{title}</h1>
                <Bookmark offer={{ ...offer, city: city.name }} place="property" />
              </div>
              {isAuthor && (
                <div className="property__controls">
                  <Link
                    to={`${AppRoute.Property}/${id}${AppRoute.Edit}`}
                    className="property__edit-link"
                  >
                    Edit
                  </Link>
                  <button
                    className="property__delete-button"
                    type="button"
                    onClick={handleDeleteClick}
                    disabled={isDeleting}
                  >
                    Delete
                  </button>
                </div>
              )}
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
              {commentsLoadStatus === SubmitStatus.Pending && <p role="status">Loading reviews…</p>}
              {commentsLoadStatus === SubmitStatus.Rejected && <p role="alert">Could not load reviews.</p>}
              <ReviewList
                reviews={comments}
                isAuthorized={isAuthorized}
                onSubmit={handleFormSubmit}
                submitStatus={commentStatus}
              />
            </div>
          </div>
          <Map
            city={city}
            locations={[{ id, ...location }]}
            activeOffer={id}
            place="property"
          />
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">
              Premium offers
            </h2>
            <div className="near-places__list places__list">
              {premiumOffers.map((premiumOffer) => (
                <Card
                  key={premiumOffer.id}
                  {...premiumOffer}
                  classPrefix="near-places"
                />
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Property;
