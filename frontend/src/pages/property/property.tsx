import { useParams } from 'react-router-dom';
import { useEffect } from 'react';

import ReviewList from '../../components/review-list/review-list';
import Map from '../../components/map/map';
import Card from '../../components/card/card';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  fetchOffer,
  fetchPremiumOffers,
  fetchComments,
  postComment,
} from '../../store/action';
import Spinner from '../../components/spinner/spinner';
import type { CommentAuth } from '../../types/types';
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
import { SubmitStatus } from '../../const';
import PropertyDetails from './property-details';
import PropertyGallery from './property-gallery';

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

  const { id, images, host, city, location } = offer;
  const isAuthor = isAuthorized && host.email === user.trim().toLowerCase();

  const handleFormSubmit = (formData: Omit<CommentAuth, 'id'>) => {
    dispatch(postComment({ id, ...formData }));
  };

  return (
    <div className="page">
      <main className="page__main page__main--property">
        <section className="property">
          <PropertyGallery images={images} />
          <div className="property__container container">
            <div className="property__wrapper">
              <PropertyDetails offer={offer} isAuthor={isAuthor} />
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
