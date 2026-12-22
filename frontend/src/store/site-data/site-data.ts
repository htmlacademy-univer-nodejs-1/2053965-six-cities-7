import { createSlice } from '@reduxjs/toolkit';

import type { SiteData } from '../../types/state';
import { StoreSlice, SubmitStatus } from '../../const';
import { fetchOffers, fetchOffer, fetchPremiumOffers, fetchComments, postComment, postFavorite, fetchFavoriteOffers } from '../action';

const initialState: SiteData = {
  offers: [],
  offersCity: null,
  offersRequestId: null,
  offersStatus: SubmitStatus.Still,
  offer: null,
  offerLoadId: null,
  isOfferLoading: false,
  favoriteOffers: [],
  isFavoriteOffersLoading: false,
  premiumOffers: [],
  comments: [],
  commentsLoadStatus: SubmitStatus.Still,
  commentStatus: SubmitStatus.Still,
};

export const siteData = createSlice({
  name: StoreSlice.SiteData,
  initialState,
  reducers: {},
  extraReducers(builder) {
    builder
      .addCase(fetchOffers.pending, (state, action) => {
        state.offersCity = action.meta.arg;
        state.offersRequestId = action.meta.requestId;
        state.offersStatus = SubmitStatus.Pending;
      })
      .addCase(fetchOffers.fulfilled, (state, action) => {
        if (state.offersRequestId === action.meta.requestId) {
          state.offers = action.payload;
          state.offersRequestId = null;
          state.offersStatus = SubmitStatus.Fullfilled;
        }
      })
      .addCase(fetchOffers.rejected, (state, action) => {
        if (state.offersRequestId === action.meta.requestId) {
          state.offersRequestId = null;
          state.offersStatus = SubmitStatus.Rejected;
        }
      })
      .addCase(fetchFavoriteOffers.pending, (state) => {
        state.isFavoriteOffersLoading = true;
      })
      .addCase(fetchFavoriteOffers.fulfilled, (state, action) => {
        state.favoriteOffers = action.payload;
        state.isFavoriteOffersLoading = false;
      })
      .addCase(fetchFavoriteOffers.rejected, (state) => {
        state.isFavoriteOffersLoading = false;
      })
      .addCase(fetchOffer.pending, (state, action) => {
        state.offerLoadId = action.meta.arg;
        state.offer = null;
        state.isOfferLoading = true;
        state.premiumOffers = [];
        state.comments = [];
        state.commentsLoadStatus = SubmitStatus.Still;
        state.commentStatus = SubmitStatus.Still;
      })
      .addCase(fetchOffer.fulfilled, (state, action) => {
        state.offer = action.payload;
        state.isOfferLoading = false;
      })
      .addCase(fetchOffer.rejected, (state, action) => {
        if (!action.meta.aborted) {
          state.isOfferLoading = false;
        }
      })
      .addCase(fetchPremiumOffers.fulfilled, (state, action) => {
        state.premiumOffers = action.payload;
      })
      .addCase(fetchComments.pending, (state) => {
        state.commentsLoadStatus = SubmitStatus.Pending;
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.comments = action.payload;
        state.commentsLoadStatus = SubmitStatus.Fullfilled;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        if (!action.meta.aborted) {
          state.commentsLoadStatus = SubmitStatus.Rejected;
        }
      })
      .addCase(postComment.pending, (state) => {
        state.commentStatus = SubmitStatus.Pending;
      })
      .addCase(postComment.fulfilled, (state, action) => {
        state.comments = action.payload;
        state.commentStatus = SubmitStatus.Fullfilled;
      })
      .addCase(postComment.rejected, (state) => {
        state.commentStatus = SubmitStatus.Rejected;
      })
      .addCase(postFavorite.fulfilled, (state, action) => {
        const updatedOffer = action.payload;
        const cityOffer = state.offers.find((offer) => offer.id === updatedOffer.id);
        if (cityOffer) {
          cityOffer.isFavorite = updatedOffer.isFavorite;
        }

        if (state.offer && state.offer.id === updatedOffer.id) {
          state.offer = updatedOffer;
        }

        if (updatedOffer.isFavorite) {
          state.favoriteOffers = state.favoriteOffers.concat(updatedOffer);
        } else {
          state.favoriteOffers = state.favoriteOffers.filter((favoriteOffer) => favoriteOffer.id !== updatedOffer.id);
        }
      });
  }
});
