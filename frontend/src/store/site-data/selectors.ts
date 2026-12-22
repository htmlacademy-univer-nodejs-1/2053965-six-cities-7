import { createSelector } from '@reduxjs/toolkit';

import type { State } from '../../types/state';
import type { Offer, CityOffer, Comment } from '../../types/types';
import { Comparator, MAX_COMMENTS, StoreSlice, SubmitStatus } from '../../const';
import { getCity, getSorting } from '../site-process/selectors';

export const getOffersStatus = (state: State): SubmitStatus => {
  const { offersCity, offersStatus } = state[StoreSlice.SiteData];
  return offersCity === getCity(state).name ? offersStatus : SubmitStatus.Still;
};

const getOffers = ({ [StoreSlice.SiteData]: SITE_DATA }: State): CityOffer[] => SITE_DATA.offers;

export const getFavoriteOffersStatus = (state: State): SubmitStatus => state[StoreSlice.SiteData].favoriteOffersStatus;
export const getFavoriteOffers = (state: State): CityOffer[] => state[StoreSlice.SiteData].favoriteOffers;
export const getIsFavoriteUpdating = (state: State, id: string): boolean => Boolean(state[StoreSlice.SiteData].favoriteRequests[id]);

export const getIsOfferLoading = ({ [StoreSlice.SiteData]: SITE_DATA }: State): boolean => SITE_DATA.isOfferLoading;
export const getOfferLoadId = ({ [StoreSlice.SiteData]: SITE_DATA }: State): string | null => SITE_DATA.offerLoadId;
export const getOffer = ({ [StoreSlice.SiteData]: SITE_DATA }: State): Offer | null => SITE_DATA.offer;

export const getPremiumOffers = ({ [StoreSlice.SiteData]: SITE_DATA }: State): CityOffer[] => SITE_DATA.premiumOffers;
export const getComments = ({ [StoreSlice.SiteData]: SITE_DATA }: State): Comment[] => SITE_DATA.comments;
export const getCommentsLoadStatus = ({ [StoreSlice.SiteData]: SITE_DATA }: State): SubmitStatus => SITE_DATA.commentsLoadStatus;
export const getCommentStatus = ({ [StoreSlice.SiteData]: SITE_DATA }: State): SubmitStatus => SITE_DATA.commentStatus;

export const selectOffers = createSelector(
  [getOffers, getCity, getSorting],
  (offers, city, sorting) => offers.filter((offer) => offer.city === city.name).sort(Comparator[sorting])
);

export const selectComments = createSelector(
  [getComments],
  (comments) => [...comments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, MAX_COMMENTS)
);
