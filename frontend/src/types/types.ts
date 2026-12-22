import { CITIES, Sorting, TYPES } from '../const';

export type CityName = typeof CITIES[number];
export type Type = typeof TYPES[number];
export type SortName = keyof typeof Sorting;

export type Location = {
  latitude: number;
  longitude: number;
};

export type City = {
  name: CityName;
  location: Location;
};

export type User = {
  name: string;
  avatarUrl: string;
  isPro: boolean;
  email: string;
};

export type UserAuth = Pick<User, 'email'> & { password: string };
export type CommentAuth = Pick<Comment, 'comment' | 'rating'> &
  Pick<Offer, 'id'>;
export type UserRegister = UserAuth & Pick<User, 'name'> & {
  type: 'regular' | 'pro';
};

export type Comment = {
  id: string;
  comment: string;
  date: string;
  rating: number;
  user: User;
};

export type Offer = {
  id: string;
  price: number;
  rating: number;
  title: string;
  isPremium: boolean;
  isFavorite: boolean;
  city: City;
  location: Location;
  previewImage: string;
  type: Type;
  bedrooms: number;
  description: string;
  goods: string[];
  host: User;
  images: string[];
  maxAdults: number;
};

export type OfferCard = Pick<Offer, 'id' | 'price' | 'rating' | 'title' | 'isPremium' | 'isFavorite' | 'previewImage' | 'type'>;

export type CityOffer = OfferCard & {
  city: CityName;
};

export type FavoriteChange = {
  offer: CityOffer;
  isFavorite: boolean;
};

export type ApiUser = Pick<User, 'name' | 'email'> & {
  avatar: string;
  type: UserRegister['type'];
};

export type ApiOffer = CityOffer & Pick<Offer, 'description'> & {
  coordinates: Location;
  rooms: number;
  guests: number;
  amenities: string[];
  author: ApiUser;
  photos: string[];
};

export type ApiComment = Pick<Comment, 'id' | 'rating'> & {
  text: string;
  postDate: string;
  author: ApiUser;
};

export type NewOffer = {
  title: string;
  description: string;
  city: City;
  previewImage: string;
  isPremium: boolean;
  type: Type;
  bedrooms: number;
  maxAdults: number;
  price: number;
  goods: string[];
  location: Location;
};
