import type { History } from 'history';
import type { AxiosInstance, AxiosError } from 'axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

import type { ApiComment, ApiOffer, ApiUser, UserAuth, User, Offer, CityName, CityOffer, Comment, CommentAuth, FavoriteChange, UserRegister, NewOffer } from '../types/types';
import { ApiRoute, AppRoute, CityLocation, HttpCode } from '../const';
import { Token } from '../utils';

export const Action = {
  FETCH_OFFERS: 'offers/fetch',
  FETCH_OFFER: 'offer/fetch',
  POST_OFFER: 'offer/post-offer',
  EDIT_OFFER: 'offer/edit-offer',
  DELETE_OFFER: 'offer/delete-offer',
  FETCH_FAVORITE_OFFERS: 'offers/fetch-favorite',
  FETCH_PREMIUM_OFFERS: 'offers/fetch-premium',
  FETCH_COMMENTS: 'offer/fetch-comments',
  POST_COMMENT: 'offer/post-comment',
  CHANGE_FAVORITE: 'favorites/change',
  LOGIN_USER: 'user/login',
  LOGOUT_USER: 'user/logout',
  FETCH_USER_STATUS: 'user/fetch-status',
  REGISTER_USER: 'user/register'
} as const;

type Extra = {
  api: AxiosInstance;
  history: History;
}

const toUser = ({ name, email, avatar, type }: ApiUser, baseURL?: string): User => ({
  name,
  email,
  avatarUrl: new URL(avatar, baseURL).href,
  isPro: type === 'pro',
});

const toComment = ({ id, rating, text, postDate, author }: ApiComment, baseURL?: string): Comment => ({
  id,
  rating,
  comment: text,
  date: postDate,
  user: toUser(author, baseURL),
});

const getCommentsUrl = (offerId: string): string => `${ApiRoute.Offers}/${encodeURIComponent(offerId)}/comments`;

const toOfferFields = (offer: NewOffer, photos: string[]) => ({
  title: offer.title,
  description: offer.description,
  city: offer.city.name,
  previewImage: offer.previewImage,
  photos,
  isPremium: offer.isPremium,
  type: offer.type,
  rooms: offer.bedrooms,
  guests: offer.maxAdults,
  price: offer.price,
  amenities: offer.goods,
  coordinates: offer.location,
});

export const fetchOffers = createAsyncThunk<CityOffer[], CityName, { extra: Extra }>(
  Action.FETCH_OFFERS,
  async (city, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<CityOffer[]>(`${ApiRoute.Cities}/${encodeURIComponent(city)}/offers`);

    return data;
  });

export const fetchFavoriteOffers = createAsyncThunk<CityOffer[], undefined, { extra: Extra }>(
  Action.FETCH_FAVORITE_OFFERS,
  async (_, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<CityOffer[]>(ApiRoute.Favorites);

    return data;
  });

export const fetchOffer = createAsyncThunk<Offer, Offer['id'], { extra: Extra }>(
  Action.FETCH_OFFER,
  async (id, { extra, signal }) => {
    const { api, history } = extra;

    try {
      const { data } = await api.get<ApiOffer>(`${ApiRoute.Offers}/${encodeURIComponent(id)}`);
      const { city, coordinates, rooms, guests, amenities, author, photos, ...card } = data;

      return {
        ...card,
        city: { name: city, location: CityLocation[city] },
        location: coordinates,
        bedrooms: rooms,
        maxAdults: guests,
        goods: amenities,
        host: toUser(author, api.defaults.baseURL),
        images: photos,
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status;

      if (!signal.aborted && (status === HttpCode.NotFound || status === HttpCode.BadRequest)) {
        history.replace(AppRoute.NotFound);
      }

      return Promise.reject(error);
    }
  });

export const postOffer = createAsyncThunk<void, NewOffer & { photos: string[] }, { extra: Extra }>(
  Action.POST_OFFER,
  async (newOffer, { extra }) => {
    const { api, history } = extra;
    const { data } = await api.post<Pick<Offer, 'id'>>(ApiRoute.Offers, {
      ...toOfferFields(newOffer, newOffer.photos),
      postDate: new Date().toISOString(),
      rating: 1,
    });
    history.push(`${AppRoute.Property}/${data.id}`);
  });

export const editOffer = createAsyncThunk<Omit<CityOffer, 'isFavorite'>, Offer & { photos: string[] }, { extra: Extra }>(
  Action.EDIT_OFFER,
  async (offer, { extra }) => {
    const { api, history } = extra;
    const { data } = await api.put<ApiOffer>(`${ApiRoute.Offers}/${encodeURIComponent(offer.id)}`, toOfferFields(offer, offer.photos));
    const { id, title, type, price, city, isPremium, rating, previewImage } = data;
    history.replace(`${AppRoute.Property}/${id}`);

    return { id, title, type, price, city, isPremium, rating, previewImage };
  });

export const deleteOffer = createAsyncThunk<void, string, { extra: Extra }>(
  Action.DELETE_OFFER,
  async (id, { extra }) => {
    const { api, history } = extra;
    await api.delete(`${ApiRoute.Offers}/${encodeURIComponent(id)}`);
    history.replace(AppRoute.Root);
  });

export const fetchPremiumOffers = createAsyncThunk<CityOffer[], CityName, { extra: Extra }>(
  Action.FETCH_PREMIUM_OFFERS,
  async (cityName, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<CityOffer[]>(`${ApiRoute.Cities}/${encodeURIComponent(cityName)}/offers`, {
      params: { isPremium: true },
    });

    return data;
  });

export const fetchComments = createAsyncThunk<Comment[], Offer['id'], { extra: Extra }>(
  Action.FETCH_COMMENTS,
  async (id, { extra }) => {
    const { api } = extra;
    const { data } = await api.get<ApiComment[]>(getCommentsUrl(id));

    return data.map((comment) => toComment(comment, api.defaults.baseURL));
  });

export const fetchUserStatus = createAsyncThunk<UserAuth['email'], undefined, { extra: Extra }>(
  Action.FETCH_USER_STATUS,
  async (_, { extra, rejectWithValue }) => {
    const { api } = extra;

    if (!Token.get()) {
      return rejectWithValue(undefined);
    }

    try {
      const { data } = await api.get<Pick<User, 'email'>>(ApiRoute.UserStatus);

      return data.email;
    } catch (error) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === HttpCode.NoAuth) {
        Token.drop();
      }

      return Promise.reject(error);
    }
  });

export const loginUser = createAsyncThunk<UserAuth['email'], UserAuth, { extra: Extra }>(
  Action.LOGIN_USER,
  async ({ email, password }, { extra }) => {
    const { api, history } = extra;
    const { data } = await api.post<{ token: string }>(ApiRoute.Login, { email, password });
    const { token } = data;

    Token.save(token);
    history.push(AppRoute.Root);

    return email;
  });

export const logoutUser = createAsyncThunk<void, undefined>(
  Action.LOGOUT_USER,
  () => {
    Token.drop();
  });

export const registerUser = createAsyncThunk<void, UserRegister, { extra: Extra }>(
  Action.REGISTER_USER,
  async (user, { extra }) => {
    const { api, history } = extra;
    await api.post(ApiRoute.Register, user);
    history.push(AppRoute.Login);
  });


export const postComment = createAsyncThunk<Comment, CommentAuth, { extra: Extra }>(
  Action.POST_COMMENT,
  async ({ id, comment, rating }, { extra }) => {
    const { api } = extra;
    const { data } = await api.post<ApiComment>(getCommentsUrl(id), { text: comment, rating });

    return toComment(data, api.defaults.baseURL);
  });

export const changeFavorite = createAsyncThunk<void, FavoriteChange, { extra: Extra }>(
  Action.CHANGE_FAVORITE,
  async ({ offer, isFavorite }, { extra, dispatch }) => {
    const { api, history } = extra;
    const url = `${ApiRoute.Favorites}/${encodeURIComponent(offer.id)}`;
    const token = Token.get();

    try {
      await api.request({ method: isFavorite ? 'put' : 'delete', url });
    } catch (error) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === HttpCode.NoAuth && token === Token.get()) {
        await dispatch(logoutUser());
        history.push(AppRoute.Login);
      }

      return Promise.reject(error);
    }
  });

