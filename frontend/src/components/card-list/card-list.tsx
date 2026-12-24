import type { SortName } from '../../types/types';

import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../../hooks';
import { setSorting } from '../../store/site-process/site-process';
import Card from '../card/card';
import Map from '../map/map';
import SortingList from '../sorting-list/sorting-list';
import Spinner from '../spinner/spinner';
import { getCity, getSorting } from '../../store/site-process/selectors';
import { getOffersStatus, selectOffers } from '../../store/site-data/selectors';
import { getAuthorizationStatus } from '../../store/user-process/selectors';
import { fetchOffers } from '../../store/action';
import { AuthorizationStatus, SubmitStatus } from '../../const';
import CardListEmpty from '../card-list-empty/card-list-empty';

const CardList = (): JSX.Element => {
  const dispatch = useAppDispatch();
  const activeSorting = useAppSelector(getSorting);
  const activeCity = useAppSelector(getCity);
  const { name: cityName } = activeCity;
  const authorizationStatus = useAppSelector(getAuthorizationStatus);
  const offersStatus = useAppSelector(getOffersStatus);
  const offers = useAppSelector(selectOffers);

  useEffect(() => {
    if (authorizationStatus !== AuthorizationStatus.Unknown) {
      dispatch(fetchOffers(cityName));
    }
  }, [authorizationStatus, cityName, dispatch]);

  const onSortingChange = (name: SortName) => {
    dispatch(setSorting(name));
  };

  if (offersStatus === SubmitStatus.Still || offersStatus === SubmitStatus.Pending) {
    return <Spinner />;
  }

  if (offersStatus === SubmitStatus.Rejected) {
    return (
      <div className="cities__places-container container">
        <p role="alert">Could not load places to stay in {cityName}.</p>
        <button className="button" type="button" onClick={() => dispatch(fetchOffers(cityName))}>
          Try again
        </button>
      </div>
    );
  }

  const isEmpty = offers.length === 0;

  return (
    <div className={`cities__places-container container${isEmpty ? ' cities__places-container page__main--index-empty' : ''}`}>
      {isEmpty ? <CardListEmpty city={activeCity.name} /> : (
        <section className="cities__places places">
          <h2 className="visually-hidden">Places</h2>
          <b className="places__found">{offers.length} places to stay in {activeCity.name}</b>
          <SortingList onChange={onSortingChange} activeSorting={activeSorting} />
          <div className="cities__places-list places__list tabs__content">
            {offers.map((offer) => (
              <Card
                key={offer.id}
                {...offer}
              />
            ))}
          </div>
        </section>)}
      <div className="cities__right-section">
        {!isEmpty && <Map locations={[]} city={activeCity} />}
      </div>
    </div>
  );
};

export default CardList;
