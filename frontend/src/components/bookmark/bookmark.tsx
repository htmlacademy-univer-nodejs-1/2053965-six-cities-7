import { useNavigate } from 'react-router-dom';
import type { CityOffer } from '../../types/types';

import { useAppDispatch, useAppSelector } from '../../hooks';
import { changeFavorite } from '../../store/action';
import { getFavoriteOffers, getFavoriteOffersStatus, getIsFavoriteUpdating } from '../../store/site-data/selectors';
import { getIsAuthorized } from '../../store/user-process/selectors';
import { AppRoute, SubmitStatus } from '../../const';

type BookmarkProps = {
    offer: CityOffer;
    place?: 'place-card' | 'property'
}

const Bookmark = ({ offer, place = 'place-card' }: BookmarkProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isAuthorized = useAppSelector(getIsAuthorized);
  const favoriteStatus = useAppSelector(getFavoriteOffersStatus);
  const isUpdating = useAppSelector((state) => getIsFavoriteUpdating(state, offer.id));
  const isActive = useAppSelector((state) => getFavoriteOffers(state).some(({ id }) => id === offer.id));
  const isDisabled = isAuthorized && (favoriteStatus !== SubmitStatus.Fullfilled || isUpdating);

  const handleButtonClick = () => {
    if (!isAuthorized) {
      navigate(AppRoute.Login);
      return;
    }

    dispatch(changeFavorite({ offer, isFavorite: !isActive }));
  };

  return (
    <button
      onClick={handleButtonClick}
      disabled={isDisabled}
      aria-pressed={isActive && isAuthorized}
      className={`${place}__bookmark-button button${(isActive && isAuthorized) ? ` ${place}__bookmark-button--active` : ''
      }`}
      type="button"
    >
      <svg className="place-card__bookmark-icon" width={place === 'property' ? 31 : 18} height={place === 'property' ? 33 : 19}>
        <use xlinkHref="#icon-bookmark"></use>
      </svg>
      <span className="visually-hidden">{(isActive && isAuthorized) ? 'From' : 'To'} bookmarks</span>
    </button>
  );
};

export default Bookmark;
