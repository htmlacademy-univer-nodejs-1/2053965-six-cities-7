import { createSlice } from '@reduxjs/toolkit';

import type { SiteData } from '../../types/state';
import { StoreSlice, SubmitStatus } from '../../const';
import { changeFavorite, deleteOffer, editOffer, fetchOffers, fetchOffer, fetchPremiumOffers, fetchComments, postComment, fetchFavoriteOffers, logoutUser } from '../action';

const initialState: SiteData = {
  offers: [],
  offersCity: null,
  offersRequestId: null,
  offersStatus: SubmitStatus.Still,
  offer: null,
  offerLoadId: null,
  isOfferLoading: false,
  favoriteOffers: [],
  favoriteOffersStatus: SubmitStatus.Still,
  favoriteLoadRequestId: null,
  favoriteRequests: {},
  premiumOffers: [],
  comments: [],
  commentsLoadStatus: SubmitStatus.Still,
  commentStatus: SubmitStatus.Still,
  commentRequestId: null,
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
      .addCase(fetchFavoriteOffers.pending, (state, action) => {
        state.favoriteOffersStatus = SubmitStatus.Pending;
        state.favoriteLoadRequestId = action.meta.requestId;
      })
      .addCase(fetchFavoriteOffers.fulfilled, (state, action) => {
        if (state.favoriteLoadRequestId === action.meta.requestId) {
          state.favoriteOffers = action.payload;
          state.favoriteOffersStatus = SubmitStatus.Fullfilled;
          state.favoriteLoadRequestId = null;
        }
      })
      .addCase(fetchFavoriteOffers.rejected, (state, action) => {
        if (state.favoriteLoadRequestId === action.meta.requestId && !action.meta.aborted) {
          state.favoriteOffersStatus = SubmitStatus.Rejected;
          state.favoriteLoadRequestId = null;
        }
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.favoriteOffers = [];
        state.favoriteOffersStatus = SubmitStatus.Still;
        state.favoriteLoadRequestId = null;
        state.favoriteRequests = {};
      })
      .addCase(fetchOffer.pending, (state, action) => {
        state.offerLoadId = action.meta.arg;
        state.offer = null;
        state.isOfferLoading = true;
        state.premiumOffers = [];
        state.comments = [];
        state.commentsLoadStatus = SubmitStatus.Still;
        state.commentStatus = SubmitStatus.Still;
        state.commentRequestId = null;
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
        const receivedIds = new Set(action.payload.map(({ id }) => id));
        state.comments = [
          ...state.comments.filter(({ id }) => !receivedIds.has(id)),
          ...action.payload,
        ];
        state.commentsLoadStatus = SubmitStatus.Fullfilled;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        if (!action.meta.aborted) {
          state.commentsLoadStatus = SubmitStatus.Rejected;
        }
      })
      .addCase(postComment.pending, (state, action) => {
        state.commentStatus = SubmitStatus.Pending;
        state.commentRequestId = action.meta.requestId;
      })
      .addCase(postComment.fulfilled, (state, action) => {
        const comment = action.payload;
        if (state.offerLoadId === action.meta.arg.id && !state.comments.some(({ id }) => id === comment.id)) {
          state.comments.unshift(comment);
        }
        if (state.commentRequestId === action.meta.requestId) {
          state.commentStatus = SubmitStatus.Fullfilled;
          state.commentRequestId = null;
        }
      })
      .addCase(postComment.rejected, (state, action) => {
        if (state.commentRequestId === action.meta.requestId) {
          state.commentStatus = SubmitStatus.Rejected;
          state.commentRequestId = null;
        }
      })
      .addCase(changeFavorite.pending, (state, action) => {
        state.favoriteRequests[action.meta.arg.offer.id] = action.meta.requestId;
      })
      .addCase(changeFavorite.fulfilled, (state, action) => {
        const { offer, isFavorite } = action.meta.arg;
        if (state.favoriteRequests[offer.id] === action.meta.requestId) {
          delete state.favoriteRequests[offer.id];
          const otherOffers = state.favoriteOffers.filter(({ id }) => id !== offer.id);
          state.favoriteOffers = isFavorite ? [...otherOffers, { ...offer, isFavorite }] : otherOffers;
        }
      })
      .addCase(changeFavorite.rejected, (state, action) => {
        const { id } = action.meta.arg.offer;
        if (state.favoriteRequests[id] === action.meta.requestId) {
          delete state.favoriteRequests[id];
        }
      })
      .addCase(editOffer.fulfilled, (state, action) => {
        const favorite = state.favoriteOffers.find(({ id }) => id === action.payload.id);
        if (favorite) {
          Object.assign(favorite, action.payload);
        }
      })
      .addCase(deleteOffer.fulfilled, (state, action) => {
        state.favoriteOffers = state.favoriteOffers.filter(({ id }) => id !== action.meta.arg);
      });
  }
});
